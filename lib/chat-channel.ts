const PREFIX = "private-challenge-";

/** The "private-" prefix makes Pusher ask our server before letting anyone listen. */
export function chatChannel(challengeId: string) {
  return PREFIX + challengeId;
}

export function challengeIdFromChannel(channel: string) {
  return channel.startsWith(PREFIX) ? channel.slice(PREFIX.length) : null;
}
