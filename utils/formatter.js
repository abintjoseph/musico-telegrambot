function formatSongInlineResults(songs) {
  return songs.map((song) => ({
    type: "article",
    id: song.id,
    title: song.name,
    description: song.artists?.primary?.[0]?.name || "Unknown Artist",
    thumb_url: song.image?.[0]?.url,
    input_message_content: {
      message_text:
        `🎵 *${song.name}*\n` +
        `🎤 ${song.artists?.primary?.[0]?.name || "Unknown"}\n\n` +
        `Tap below to play/download.`,
      parse_mode: "Markdown"
    },
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: "▶ Play / Download",
            callback_data: `play_${song.id}`
          }
        ]
      ]
    }
  }));
}

module.exports = { formatSongInlineResults };
