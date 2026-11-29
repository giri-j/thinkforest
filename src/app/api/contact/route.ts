// ─────────────────────────────────────────────────────────────
// POST /api/contact
// Contact 폼 내용을 받아 Resend로 기리 메일함에 보내는 서버 코드입니다.
// API 키는 서버에만 있어서 방문자 브라우저에 노출되지 않습니다.
// ─────────────────────────────────────────────────────────────
import { NextResponse } from 'next/server';
import {
  EMAIL_RE,
  LIMITS,
  TOPICS,
  topicLabel,
} from '@/components/contact/contact-config';

export const runtime = 'nodejs';

const MIN_FILL_MS = 2500; // 2.5초 안에 다 채운 제출은 봇으로 간주

type Payload = {
  topic?: unknown;
  name?: unknown;
  email?: unknown;
  org?: unknown;
  message?: unknown;
  consent?: unknown;
  website?: unknown; // 허니팟(사람 눈에는 안 보이는 칸)
  elapsed?: unknown;
};

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

const esc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export async function POST(req: Request) {
  let body: Payload;
  try {
    body = (await req.json()) as Payload;
  } catch {
    return NextResponse.json({ ok: false, error: 'bad_request' }, { status: 400 });
  }

  // 1) 봇 차단: 허니팟이 채워졌거나 너무 빨리 제출되면 조용히 "성공"인 척 끝냅니다.
  if (str(body.website)) return NextResponse.json({ ok: true });
  if (typeof body.elapsed === 'number' && body.elapsed < MIN_FILL_MS) {
    return NextResponse.json({ ok: true });
  }

  // 2) 입력값 검사 (브라우저에서 한 번 했어도 서버에서 다시 확인)
  const topic = str(body.topic);
  const name = str(body.name);
  const email = str(body.email);
  const org = str(body.org);
  const message = str(body.message);

  const valid =
    TOPICS.some((t) => t.id === topic) &&
    name.length > 0 &&
    name.length <= LIMITS.name &&
    EMAIL_RE.test(email) &&
    email.length <= LIMITS.email &&
    org.length <= LIMITS.org &&
    message.length >= LIMITS.messageMin &&
    message.length <= LIMITS.messageMax &&
    body.consent === true;

  if (!valid) {
    return NextResponse.json({ ok: false, error: 'invalid' }, { status: 422 });
  }

  // 3) 환경변수 확인 (Vercel > Settings > Environment Variables 에 넣는 값)
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL || '기획의 숲 <onboarding@resend.dev>';

  if (!apiKey || !to) {
    console.error('[contact] RESEND_API_KEY 또는 CONTACT_TO_EMAIL 환경변수가 없습니다.');
    return NextResponse.json({ ok: false, error: 'not_configured' }, { status: 500 });
  }

  // 4) 메일 본문 만들기
  const label = topicLabel(topic);
  const rows: [string, string][] = [
    ['유형', label],
    ['이름', name],
    ['이메일', email],
    ...(org ? ([['소속', org]] as [string, string][]) : []),
  ];

  // 메일 앱(특히 네이버·Gmail)은 색 상속과 rgba를 무시하는 경우가 많아서
  // 모든 글자에 불투명 hex 색을 직접 지정하고, 배경도 bgcolor 속성으로 한 번 더 겁니다.
  const C = {
    bg: '#0b0f0c',
    box: '#1c211d',
    line: '#343a35',
    text: '#f5f1e8',
    label: '#b5ae9f',
    accent: '#e1b970',
    muted: '#a39d90',
  };
  const font = "-apple-system,'Apple SD Gothic Neo','Malgun Gothic',sans-serif";

  const html = `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.bg}" style="max-width:560px;margin:0 auto;background:${C.bg};border-radius:14px;font-family:${font}">
    <tr><td style="padding:28px;color:${C.text}">
      <p style="margin:0 0 6px;font-size:11px;letter-spacing:.24em;color:${C.accent};font-family:monospace">[ 기획의 숲 ] — NEW LETTER</p>
      <h1 style="margin:0 0 22px;font-size:22px;line-height:1.4;color:${C.text}">${esc(name)}님이 ${esc(label)} 문의를 보냈어요</h1>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-size:14px;margin-bottom:22px">
        ${rows
          .map(
            ([k, v]) =>
              `<tr><td width="84" style="padding:10px 0;width:84px;color:${C.label};border-bottom:1px solid ${C.line};font-family:${font}">${esc(k)}</td><td style="padding:10px 0;color:${C.text};font-weight:600;border-bottom:1px solid ${C.line};font-family:${font}">${esc(v)}</td></tr>`,
          )
          .join('')}
      </table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.box}" style="background:${C.box};border-radius:10px">
        <tr><td style="padding:18px;white-space:pre-wrap;font-size:15px;line-height:1.75;color:${C.text};font-family:${font}">${esc(message)}</td></tr>
      </table>
      <p style="margin:22px 0 0;font-size:12px;color:${C.muted}">이 메일에서 바로 '답장'을 누르면 <span style="color:${C.accent}">${esc(email)}</span> 로 회신됩니다.</p>
    </td></tr>
  </table>`;

  const text = [
    `[기획의 숲] ${label} 문의`,
    '',
    ...rows.map(([k, v]) => `${k}: ${v}`),
    '',
    message,
  ].join('\n');

  // 5) Resend로 발송
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email, // 받은 메일에서 '답장'을 누르면 문의자에게 바로 감
        subject: `[기획의 숲] ${label} · ${name}`,
        html,
        text,
      }),
    });

    if (!res.ok) {
      console.error('[contact] Resend 오류', res.status, await res.text());
      return NextResponse.json({ ok: false, error: 'send_failed' }, { status: 502 });
    }
  } catch (err) {
    console.error('[contact] 발송 중 예외', err);
    return NextResponse.json({ ok: false, error: 'send_failed' }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
