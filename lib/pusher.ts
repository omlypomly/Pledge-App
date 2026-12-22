import Pusher from "pusher";

let client: Pusher | undefined;

/** Null when live chat isn't configured. Messages are still saved without it. */
export function getPusher(): Pusher | null {
  const { PUSHER_APP_ID: appId, PUSHER_APP_KEY: key, PUSHER_APP_SECRET: secret, PUSHER_CLUSTER: cluster } = process.env;
  if (!appId || !key || !secret || !cluster) return null;
  return (client ??= new Pusher({ appId, key, secret, cluster, useTLS: true }));
}
