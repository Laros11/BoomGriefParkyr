# BoomGriefParkyr

Private hosting-management dashboard starter for Hosting-Minecraft.pro.

## Run locally
1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Set `ADMIN_PASSWORD` and `SESSION_SECRET` in your environment.
4. Run `npm start`.
5. Open `http://localhost:3000`.

## Deploy to Render
1. Create a GitHub repository named `BoomGriefParkyr` and upload this folder.
2. In Render, choose **New + → Blueprint** and select the repository.
3. Render reads `render.yaml`. Set `ADMIN_PASSWORD` when prompted.
4. Deploy.

## Provider API integration
The dashboard UI and authenticated backend skeleton are ready. Real console, plugin, port, file and backup operations are deliberately not faked: they must be implemented against Hosting-Minecraft.pro's official API documentation and permissions. Add the provider API token as a Render secret environment variable after confirming the provider's supported API.

Never put hosting credentials in browser JavaScript or commit `.env` files.

## Requested command output
The requested command is `/BoomGriefParkyr`; its command output must be exactly:
`BoomGrief самый лучший сервер`

This is a specification note; the actual command target (Minecraft plugin, hosting console, or another command system) must be confirmed before implementing it.
