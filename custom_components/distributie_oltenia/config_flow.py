import logging
import voluptuous as vol
from homeassistant import config_entries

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

STEP_USER_DATA_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_EMAIL): str,
        vol.Required(CONF_PASSWORD): str,
        vol.Optional(CONF_POD): str,
        vol.Optional(CONF_TOKEN): str,
        vol.Optional(CONF_WAF_COOKIE): str,
    }
)

class ConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Handle a config flow for Distribuție Oltenia."""

    VERSION = 1

    async def async_step_user(self, user_input=None):
        """Handle the initial step."""
        errors = {}

        if user_input is not None:
            try:
                # Validate credentials
                valid = await self._validate_input(user_input)
                
                if valid:
                    return self.async_create_entry(
                        title=user_input[CONF_EMAIL], data=user_input
                    )
                else:
                    errors["base"] = "invalid_auth"
            except Exception:
                _LOGGER.exception("Unexpected exception")
                errors["base"] = "unknown"

        return self.async_show_form(
            step_id="user", data_schema=STEP_USER_DATA_SCHEMA, errors=errors
        )

    async def _validate_input(self, data):
        """Validate the user input allows us to connect."""
        cookie = data.get(CONF_WAF_COOKIE)
        if not cookie:
            def _read_cookie_file():
                try:
                    with open(
                        self.hass.config.path("distributie_oltenia_cookie.txt"),
                        encoding="utf-8",
                    ) as fh:
                        return fh.read().strip() or None
                except OSError:
                    return None

            cookie = await self.hass.async_add_executor_job(_read_cookie_file)
        portal = DEOPortal(
            data[CONF_EMAIL], 
            data[CONF_PASSWORD], 
            data.get(CONF_TOKEN),
            data.get(CONF_POD),
            cookie,
        )
        if not await portal.login():
            return False
            
        return True
