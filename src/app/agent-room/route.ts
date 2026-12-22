const AGENT_ROOM = "https://jadens-agent-room.raatsja745.chatgpt.site/";

export function GET() {
  return new Response(null, {
    status: 307,
    headers: {
      Location: AGENT_ROOM,
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
