
import os
import asyncio
import logging

import discord
from discord.ext import commands
from dotenv import load_dotenv

load_dotenv()

TOKEN = os.getenv("DISCORD_TOKEN")

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
log = logging.getLogger("bot")

# Intents: welke gebeurtenissen de bot mag ontvangen van Discord.
# member_events en message_content zijn nodig voor welkomstberichten,
# auto-rol en het lezen van berichten voor commands/leveling.
intents = discord.Intents.default()
intents.members = True
intents.message_content = True

bot = commands.Bot(command_prefix="!", intents=intents, help_command=commands.DefaultHelpCommand())

STARTUP_EXTENSIONS = [
    "cogs.moderation",
    "cogs.welcome",
    "cogs.leveling",
    "cogs.utility",
]


@bot.event
async def on_ready():
    log.info(f"Ingelogd als {bot.user} (ID: {bot.user.id})")
    try:
        synced = await bot.tree.sync()
        log.info(f"{len(synced)} slash commands gesynchroniseerd.")
    except Exception as e:
        log.error(f"Fout bij synchroniseren van slash commands: {e}")
    await bot.change_presence(activity=discord.Game(name="!help voor commands"))


async def main():
    if not TOKEN:
        raise RuntimeError(
            "Geen DISCORD_TOKEN gevonden. Zet je token in een .env bestand (zie .env.example)."
        )

    async with bot:
        for extension in STARTUP_EXTENSIONS:
            try:
                await bot.load_extension(extension)
                log.info(f"Extensie geladen: {extension}")
            except Exception as e:
                log.error(f"Kon extensie {extension} niet laden: {e}")

        await bot.start(TOKEN)


if __name__ == "__main__":
    asyncio.run(main())
