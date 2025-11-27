const { Telegraf } = require("telegraf");
require("dotenv").config();

const songSearch = require("./controllers/songSearch");
const { fetchSongById, getBestAudioUrl } = require("./controllers/songDownload");
const fetchSimilarSongs = require("./controllers/songSuggestions");

const { formatSongInlineResults } = require("./utils/formatter");

const bot = new Telegraf(process.env.BOT_TOKEN);

// ----------------------
// START COMMAND
// ----------------------
bot.start((ctx) => {
  ctx.reply(
    "🎵 *Welcome to MuSiCo!* \n\n" +
    "You can search for any song instantly using inline mode.\n\n" +
    "👉 Type anywhere:\n" +
    "`@mu_si_co_bot song name`\n\n" +
    "Or simply tap the button below to start searching ⬇️",
    {
      parse_mode: "Markdown",
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: "🔍 Search Music",
              switch_inline_query_current_chat: ""
            }
          ]
        ]
      }
    }
  );
});

// ----------------------
// DEVELOPER COMMAND
// ----------------------
bot.command("developer", (ctx) => {
  ctx.reply(
    "👨‍💻 *Bot Developer Information*\n\n" +
    "🧑‍💻 *Name:* Abin Joseph\n" +
    "🌐 *Email:* abintjoseph2021@gmail.com\n" +

    "Feel free to contact me for projects or collaborations! 🚀",
    { parse_mode: "Markdown" }
  );
});

// ----------------------
// SEARCHSONG COMMAND
// ----------------------
bot.command("searchsong", (ctx) => {
  ctx.reply(
    "🔍 *Start searching for songs now!* \n\n" +
    "Tap the button below to open inline search:",
    {
      parse_mode: "Markdown",
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: "🎵 Search Songs",
              switch_inline_query_current_chat: ""
            }
          ]
        ]
      }
    }
  );
});


// ----------------------
// INLINE SEARCH
// ----------------------
bot.on("inline_query", async (ctx) => {
  const query = ctx.inlineQuery.query.trim();
  if (!query) return;

  const songs = await songSearch(query);
  const results = formatSongInlineResults(songs);

  return ctx.answerInlineQuery(results, { cache_time: 1 });
});

// ----------------------
// PLAY + SIMILAR SONGS HANDLER
// ----------------------
bot.on("callback_query", async (ctx) => {
  ctx.answerCbQuery("⏳ Please wait...").catch((err) => {
    console.error("Error answering callback query:", err);
  });

  try {
    const data = ctx.callbackQuery.data;
    console.log("CALLBACK DATA:", data);

    // ---------------------------
    // PLAY HANDLER
    // ---------------------------
    if (data.startsWith("play_")) {
      const id = data.substring("play_".length);

      const song = await fetchSongById(id);
      const url = getBestAudioUrl(song.downloadUrl);

      if (!url) {
        return ctx.telegram.sendMessage(ctx.callbackQuery.from.id, "⚠ Could not find a valid download URL.");
      }

      await ctx.telegram.sendAudio(
        ctx.callbackQuery.from.id,
        { url },
        {
          timeout: 180000,
          title: song.name,
          performer: song.artists?.primary?.[0]?.name || "",
          thumbnail: song.image?.[0]?.url,
          reply_markup: {
            inline_keyboard: [
              [{ text: "🔄 Similar Songs", callback_data: `similar_${song.id}` }]
            ]
          }
        }
      );

      await ctx.telegram.sendMessage(
        ctx.callbackQuery.from.id,
        "Tap below to search for another song ⬇️",
        {
          reply_markup: {
            inline_keyboard: [
              [
                { text: "🔍 Search Again", switch_inline_query_current_chat: "" }
              ]
            ]
          }
        }
      );
    }

    // -------------------------------------------------
    // STEP 4 — SIMILAR SONGS HANDLER
    // -------------------------------------------------
    if (data.startsWith("similar_")) {
      const id = data.substring("similar_".length);

      // Fetch similar songs but don't wait for the result here.
      // This allows the bot to remain responsive to other commands.
      fetchSimilarSongs(id)
        .then(async (songs) => {
          if (!songs || !songs.length) {
            return ctx.telegram.sendMessage(
              ctx.callbackQuery.from.id,
              "❌ No similar songs found."
            );
          }

          const buttons = songs.map((song) => [
            {
              text: `${song.name} — ${song.artists?.primary?.[0]?.name || ""}`,
              callback_data: `play_${song.id}`,
            },
          ]);

          await ctx.telegram.sendMessage(
            ctx.callbackQuery.from.id,
            "🔄 *Similar Songs:*",
            {
              parse_mode: "Markdown",
              reply_markup: { inline_keyboard: buttons },
            }
          );
        })
        .catch((err) => {
          console.error("Similar Songs Error:", err.message);
          ctx.telegram.sendMessage(ctx.callbackQuery.from.id, "⚠ The API failed to find similar songs. Please try another song.");
        });
    }

  } catch (err) {
    console.error("Callback Error:", err);
    ctx.telegram.sendMessage(ctx.callbackQuery.from.id, "⚠ Failed to process your request.");
  }
});


// Launch
bot.launch();
console.log("🎵 Inline Music Bot is running...");
