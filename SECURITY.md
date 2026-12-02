# Security

Report a suspected credential leak privately to the repository owner.

Local packages include private/runtime and/or src/js/config.local.js. Keep them
private. Public builds exclude those files and do not include personal playlists,
catalog URLs, account tokens or signing material. Do not upload local WGT files.

Vetro provides administrative access to the TV. Use its existing pairing and
network controls. The catalog bridge reads only the active Nuvio profile and
queries configured metadata providers; it does not fetch or launch streams.
Its registry is root-owned and must remain mode 600 in a mode 700 directory.

The catalog bridge and Spotify/TizenTube bridges are separate integrations.
The unsigned public package alone does not install or configure those services.
