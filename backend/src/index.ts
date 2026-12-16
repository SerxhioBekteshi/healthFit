import { createApp } from '@/app';
import { env } from '@/config/env';
import { startSuspendOverdueJob } from '@/jobs/suspend-overdue';

createApp().listen(env.port, () => {
  console.log(`API listening on http://localhost:${env.port}`);
  startSuspendOverdueJob();
});
