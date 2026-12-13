import {
  EmailThread,
  getGoogleAuth,
  GoogleOAuthRecord,
  saveGoogleAuth,
} from "@/lib/store";

export const GOOGLE_OAUTH_SCOPES = [
  "openid",
  "email",
  "profile",
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.modify",
  "https://www.googleapis.com/auth/gmail.send",
].join(" ");

export function getGoogleOAuthConfig() {
  const clientId = (process.env.GOOGLE_CLIENT_ID || "").trim();
  const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || "").trim();
  return {
    clientId,
    clientSecret,
    configured: Boolean(clientId && clientSecret),
  };
}

export function buildGoogleAuthUrl(redirectUri: string, state: string): string {
  const { clientId } = getGoogleOAuthConfig();
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: GOOGLE_OAUTH_SCOPES,
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeGoogleCode(
  code: string,
  redirectUri: string
): Promise<GoogleOAuthRecord> {
  const { clientId, clientSecret } = getGoogleOAuthConfig();
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenRes.ok) {
    const errText = await tokenRes.text();
    throw new Error(`Google token exchange failed: ${errText}`);
  }

  const tokenData = (await tokenRes.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in: number;
    scope?: string;
  };

  const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  const userInfo = userRes.ok
    ? ((await userRes.json()) as { email?: string; name?: string; picture?: string })
    : {};

  const existing = await getGoogleAuth();
  const record: GoogleOAuthRecord = {
    email: userInfo.email || existing?.email || "connected@gmail.com",
    name: userInfo.name || existing?.name || "Google User",
    picture: userInfo.picture || existing?.picture,
    accessToken: tokenData.access_token,
    refreshToken: tokenData.refresh_token || existing?.refreshToken,
    expiresAt: Date.now() + Math.max(300, tokenData.expires_in - 60) * 1000,
    scope: tokenData.scope || GOOGLE_OAUTH_SCOPES,
    connectedAt: new Date().toISOString(),
  };

  await saveGoogleAuth(record);
  return record;
}

export async function getValidGoogleAccessToken(): Promise<GoogleOAuthRecord | null> {
  const auth = await getGoogleAuth();
  if (!auth) return null;

  if (Date.now() < auth.expiresAt - 30_000) {
    return auth;
  }

  const { clientId, clientSecret, configured } = getGoogleOAuthConfig();
  if (!configured || !auth.refreshToken) {
    return auth;
  }

  try {
    const refreshRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: auth.refreshToken,
        grant_type: "refresh_token",
      }),
    });
    if (!refreshRes.ok) return auth;
    const data = (await refreshRes.json()) as {
      access_token: string;
      expires_in: number;
    };
    const updated: GoogleOAuthRecord = {
      ...auth,
      accessToken: data.access_token,
      expiresAt: Date.now() + Math.max(300, data.expires_in - 60) * 1000,
    };
    await saveGoogleAuth(updated);
    return updated;
  } catch {
    return auth;
  }
}

function decodeBase64Url(input: string): string {
  try {
    const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
    return Buffer.from(normalized, "base64").toString("utf8");
  } catch {
    return "";
  }
}

interface GmailPart {
  mimeType?: string;
  body?: { data?: string };
  parts?: GmailPart[];
}

function extractPlainText(payload?: GmailPart): string {
  if (!payload) return "";
  if (payload.mimeType === "text/plain" && payload.body?.data) {
    return decodeBase64Url(payload.body.data).trim();
  }
  if (Array.isArray(payload.parts)) {
    for (const part of payload.parts) {
      const found = extractPlainText(part);
      if (found) return found;
    }
  }
  if (payload.body?.data) {
    return decodeBase64Url(payload.body.data)
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  return "";
}

function parseFromHeader(fromRaw: string): { name: string; email: string; org: string } {
  const match = fromRaw.match(/^(?:"?([^"<]+)"?\s*)?<([^>]+)>$/);
  const email = (match ? match[2] : fromRaw).trim();
  const name = (match?.[1] || email.split("@")[0] || "Sender").trim();
  const domain = email.split("@")[1] || "";
  const org = domain && !domain.includes("gmail.com") ? domain : "Gmail";
  return { name, email, org };
}

export async function fetchRealGmailThreads(maxResults = 10): Promise<EmailThread[] | null> {
  const auth = await getValidGoogleAccessToken();
  if (!auth) return null;

  try {
    const gmailQuery = encodeURIComponent(
      "category:primary -category:promotions -category:social -category:updates -category:forums -in:spam -in:trash"
    );
    const listRes = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/threads?maxResults=${maxResults}&labelIds=INBOX&q=${gmailQuery}`,
      {
        headers: { Authorization: `Bearer ${auth.accessToken}` },
        cache: "no-store",
      }
    );
    if (!listRes.ok) return null;
    const listData = (await listRes.json()) as { threads?: Array<{ id: string }> };
    const threadIds = (listData.threads || []).slice(0, maxResults).map((t) => t.id);
    if (threadIds.length === 0) return [];

    const detailed = await Promise.all(
      threadIds.map(async (tid) => {
        const res = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/threads/${encodeURIComponent(
            tid
          )}?format=full`,
          {
            headers: { Authorization: `Bearer ${auth.accessToken}` },
            cache: "no-store",
          }
        );
        if (!res.ok) return null;
        return (await res.json()) as {
          id: string;
          messages?: Array<{
            id: string;
            labelIds?: string[];
            internalDate?: string;
            snippet?: string;
            payload?: GmailPart & {
              headers?: Array<{ name: string; value: string }>;
            };
          }>;
        };
      })
    );

    const selfEmail = auth.email.toLowerCase();
    const threads: EmailThread[] = [];

    for (const item of detailed) {
      if (!item || !item.messages || item.messages.length === 0) continue;
      const firstMsg = item.messages[0];
      const lastMsg = item.messages[item.messages.length - 1];
      const getHeader = (
        msg: NonNullable<typeof item.messages>[number],
        name: string
      ): string =>
        msg.payload?.headers?.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value ||
        "";

      const subject = getHeader(firstMsg, "Subject") || "(No subject)";
      // Find first non-self sender as client
      let clientSender = parseFromHeader(getHeader(firstMsg, "From"));
      for (const m of item.messages) {
        const parsed = parseFromHeader(getHeader(m, "From"));
        if (parsed.email.toLowerCase() !== selfEmail) {
          clientSender = parsed;
          break;
        }
      }

      const isUnread = item.messages.some((m) => (m.labelIds || []).includes("UNREAD"));
      const messages = item.messages.map((m) => {
        const from = parseFromHeader(getHeader(m, "From"));
        const isMe = from.email.toLowerCase() === selfEmail;
        const bodyText = extractPlainText(m.payload) || m.snippet || "";
        const ts = m.internalDate
          ? new Date(Number(m.internalDate)).toISOString()
          : new Date().toISOString();
        return {
          id: m.id,
          sender: (isMe ? "trent" : "client") as "client" | "trent",
          body: bodyText.slice(0, 2000),
          timestamp: ts,
        };
      });

      const createdAt = messages[0]?.timestamp || new Date().toISOString();
      const updatedAt = messages[messages.length - 1]?.timestamp || createdAt;

      threads.push({
        id: `gmail_${item.id}`,
        fromName: clientSender.name,
        fromEmail: clientSender.email,
        organization: clientSender.org,
        subject,
        status: isUnread ? "unread" : "replied",
        createdAt,
        updatedAt,
        messages,
      });
    }

    return threads;
  } catch (err) {
    console.warn("fetchRealGmailThreads failed:", err);
    return null;
  }
}

export async function sendRealGmailReply(
  gmailThreadId: string,
  bodyText: string
): Promise<boolean> {
  const auth = await getValidGoogleAccessToken();
  if (!auth) return false;

  const rawThreadId = gmailThreadId.replace(/^gmail_/, "");
  const threadRes = await fetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/threads/${encodeURIComponent(
      rawThreadId
    )}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Message-ID`,
    {
      headers: { Authorization: `Bearer ${auth.accessToken}` },
      cache: "no-store",
    }
  );
  if (!threadRes.ok) return false;

  const threadData = (await threadRes.json()) as {
    messages?: Array<{
      payload?: { headers?: Array<{ name: string; value: string }> };
    }>;
  };
  const msgs = threadData.messages || [];
  if (msgs.length === 0) return false;

  const last = msgs[msgs.length - 1];
  const getH = (name: string) =>
    last.payload?.headers?.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value || "";

  const toHeader = getH("From") || auth.email;
  const rawSubject = getH("Subject") || "Re: Message";
  const subject = rawSubject.toLowerCase().startsWith("re:") ? rawSubject : `Re: ${rawSubject}`;
  const msgId = getH("Message-ID");

  const rfc2822 = [
    `To: ${toHeader}`,
    `Subject: ${subject}`,
    msgId ? `In-Reply-To: ${msgId}` : "",
    msgId ? `References: ${msgId}` : "",
    `Content-Type: text/plain; charset="UTF-8"`,
    "",
    bodyText,
  ]
    .filter(Boolean)
    .join("\r\n");

  const raw = Buffer.from(rfc2822, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const sendRes = await fetch(
    "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${auth.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        raw,
        threadId: rawThreadId,
      }),
    }
  );

  if (sendRes.ok) {
    // Also mark thread as read
    await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/threads/${encodeURIComponent(
        rawThreadId
      )}/modify`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${auth.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ removeLabelIds: ["UNREAD"] }),
      }
    ).catch(() => {});
    return true;
  }
  return false;
}
