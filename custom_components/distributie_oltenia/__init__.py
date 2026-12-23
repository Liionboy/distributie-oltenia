from datetime import timedelta
import logging

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .const import (
    DOMAIN,
    CONF_EMAIL,
    CONF_PASSWORD,
    CONF_TOKEN,
    CONF_POD,
    CONF_WAF_COOKIE,
)
from .deo import DEOPortal

_LOGGER = logging.getLogger(__name__)

PLATFORMS: list[Platform] = [Platform.SENSOR]


def _read_cookie_file(hass: HomeAssistant):
    """Read optional WAF cookie from <config>/distributie_oltenia_cookie.txt."""
    path = hass.config.path("distributie_oltenia_cookie.txt")
    try:
        with open(path, encoding="utf-8") as fh:
            return fh.read().strip() or None
    except OSError:
        return None


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up Distribuție Oltenia from a config entry."""

    email = entry.data[CONF_EMAIL]
    password = entry.data[CONF_PASSWORD]
    token = entry.data.get(CONF_TOKEN)
    pod = entry.data.get(CONF_POD)
    cookie = entry.data.get(CONF_WAF_COOKIE)
    if not cookie:
        cookie = await hass.async_add_executor_job(_read_cookie_file, hass)

    portal = DEOPortal(email, password, token, pod, cookie)

    async def async_update_data():
        """Fetch data from API."""
        _LOGGER.debug("DEO Coordinator: Starting data refresh...")
        data = await portal.get_consumption_data()

        if not data:
            # Try re-login once if failed
            _LOGGER.warning("DEO Coordinator: First attempt failed, retrying with re-login...")
            await portal.login()
            data = await portal.get_consumption_data()

        if not data:
            _LOGGER.error("DEO Coordinator: Failed to fetch data after retry!")
            raise UpdateFailed("Failed to fetch consumption data")

        _LOGGER.info("DEO Coordinator: Successfully fetched %d records", len(data))
        return data

    coordinator = DataUpdateCoordinator(
        hass,
        _LOGGER,
        name=DOMAIN,
        update_method=async_update_data,
        update_interval=timedelta(hours=6),
    )

    await coordinator.async_config_entry_first_refresh()

    hass.data.setdefault(DOMAIN, {})
    hass.data[DOMAIN][entry.entry_id] = coordinator

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)

    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a config entry."""
    if unload_ok := await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        hass.data[DOMAIN].pop(entry.entry_id)

    return unload_ok
