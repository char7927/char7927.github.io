import express from 'express';
import { Apinator } from '@apinator/server';

const client = new Apinator({
  appId: '0baf07b7-d275-4dec-a1d5-818de386e408',
  key: 'app_cbe0c157b60cb95ab21811d8b3ec9bff08d94364',
  secret: process.env.APINATOR_SECRET!,
  cluster: 'eu'
});

type User = { id: string; name: string };

// Replace these two with your own session lookup and access rules.
const currentUser = (req: express.Request): User | null => ({ id: 'user-123', name: 'Alice' });
const canJoin = (user: User, channelName: string) => true;

const app = express();
app.use(express.json()); // the client SDK posts JSON

app.post('/realtime/auth', (req, res) => {
  const { socket_id, channel_name } = req.body;

  const user = currentUser(req);
  if (!user || !canJoin(user, channel_name)) {
    return res.sendStatus(403);
  }

  const channelData = channel_name.startsWith('presence-')
    ? JSON.stringify({ user_id: user.id, user_info: { name: user.name } })
    : undefined;

  res.json(client.authenticateChannel(socket_id, channel_name, channelData));
});

app.listen(3000);
