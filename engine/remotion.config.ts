import {Config} from '@remotion/cli/config';
// Use the system Chrome when present (GitHub ubuntu runners and this workspace have one).
if (process.env.CHROME_PATH) Config.setBrowserExecutable(process.env.CHROME_PATH);
if (!process.env.RENDER_GL) Config.setChromiumOpenGlRenderer('swangle');
