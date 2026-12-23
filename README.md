# 🔌 Distribuție Oltenia - Home Assistant Integration

[![hacs_badge](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://github.com/hacs/integration)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2024.1+-blue.svg)

<img width="155" height="155" alt="logo" src="https://github.com/user-attachments/assets/3ea8f803-95dd-4fe9-8f69-f3c3e70d6db7" />

Custom Home Assistant integration that monitors your electricity consumption and
production from the Distribuție Oltenia customer portal.

Card for the integration: https://github.com/Liionboy/distributie-oltenia-card

Card bundled with the integration (v1): `custom_components/distributie_oltenia/www/distributie-oltenia-card.js`
Lovelace resource: `/local/distributie-oltenia-card.js` (after copying it into `/config/www/`)

---

## ✨ Features

- 📊 **Active Energy Index** — current meter reading (kWh)
- ☀️ **Active Production** — for prosumers with solar panels
- 📈 **Consumption History** — historical reading data
- 🔄 **Automatic Refresh** — every 6 hours

---

## 📋 Requirements

- Home Assistant 2024.1 or newer
- An active account on [portal.distributieoltenia.ro](https://portal.distributieoltenia.ro)
- Python 3.11+

---

## 🚀 Installation

### Option 1: Manual

1. Download the latest release from [Releases](../../releases)
2. Copy the `custom_components/distributie_oltenia` folder into:

   ```bash
   /config/custom_components/distributie_oltenia/
   ```

3. Restart Home Assistant

### Option 2: HACS (Custom Repository)

1. Open HACS → Integrations
2. Click the 3 dots (⋮) → Custom repositories
3. Add this repository's URL
4. Search for "Distribuție Oltenia" and install it
5. Restart Home Assistant

---

## 🔑 Getting the Token (optional)

The portal exposes a long token in the page URL. The integration can use it,
or try to discover it automatically if you leave the field empty. Providing it
is recommended.

1. **Open the portal** in your browser:

   ```bash
   https://portal.distributieoltenia.ro
   ```

2. **Log in** with your credentials.

3. **Navigate** to "Istoric indecsi si consum":
   - Click your consumption location
   - Click the green **"Istoric indecsi si consum"** button

4. **Copy the token** from the address bar:

   ```bash
   https://portal.distributieoltenia.ro/pages/istoricIndecsi?token=eyJfX21ldGFk...
   ```

   Copy everything after `token=` (the text starting with `eyJ`).

### Alternative (View Source)

1. On the "Istoric indecsi" page press `Ctrl+U`
2. Search for `token=eyJ` with `Ctrl+F`
3. Copy the token you find

---

## ⚙️ Configuration

1. Go to **Settings** → **Devices & Services** → **+ Add Integration**
2. Search for **"Distribuție Oltenia"**
3. Fill in the form:

| Field | Description | Required |
| :--- | :--- | :---: |
| Email | Portal account email | ✅ |
| Password | Portal account password | ✅ |
| POD | POD code (23 digits) | ❌ |
| Token | Token copied from the portal (see above) | ❌ (recommended) |
| WAF cookie | Only needed if the portal challenges the server with a CAPTCHA (see below) | ❌ |

4. Submit. The integration logs in to the portal and creates the sensors on the
   first successful refresh.

### WAF cookie (only when the portal shows a CAPTCHA to the server)

The portal sits behind a Web Application Firewall (CudaWAAS). If it starts
answering the integration's requests with a *"Validation request"* CAPTCHA
page, the log shows:

```
DEO: WAF captcha challenge received — set/refresh waf_cookie (x-bni-ci, BNIS_x-bni-jas)
```

In that case the WAF clearance cookie must be supplied. You can do it in either of two ways:

**Option A — file on Home Assistant (recommended)**

Create `/config/distributie_oltenia_cookie.txt` (chmod 600) containing the
cookie header value, e.g.:

```
x-bni-ci=...; BNIS_x-bni-jas=...
```

The integration reads this file automatically whenever the `WAF cookie` field
is left empty.

**Option B — the `WAF cookie` field**

Paste the same `name=value; name2=value2` string in the **WAF cookie** field of
the integration form.

### How to obtain the WAF cookie

1. Open https://portal.distributieoltenia.ro in your browser.
2. If you are shown the CAPTCHA (*"User validation required to continue"*),
   solve it once.
3. Press `F12` → **Application** (Chrome) / **Storage** (Firefox) → **Cookies**
   → `https://portal.distributieoltenia.ro`.
4. Copy the `Name` and `Value` of the WAF cookies (`x-bni-ci`,
   `BNIS_x-bni-jas` — or `x-bni-fpc` / `x-bni-rncf` if those are what your
   browser shows) and join them as `name=value; name2=value2`.

> **Note:** the CAPTCHA challenge is triggered by browser fingerprint / header
> heuristics. The integration deliberately sends minimal HTTP headers (only a
> `User-Agent`) to avoid triggering it; keep them that way if you fork the code.

---

## 📊 Sensors

After configuration the following sensors are available:

| Entity | Description | Unit |
| :--- | :--- | :--- |
| `sensor.deo_energie_activa_XXXXX` | Current consumed energy index (register 1.8.0) | kWh |
| `sensor.deo_productie_activa_XXXXX` | Injected energy (register 2.8.0, prosumers) | kWh |

> **Note:** `XXXXX` is your meter serial number.

### Sensor attributes

- `reading_date` — date of the last reading
- `consumption` / `returned` — consumption/injection for the current period (kWh)
- `meter_serial` — meter serial number
- `register_code` — meter register (1.8.0 / 2.8.0)
- `reading_type` — reading type

---

## 🔧 Troubleshooting

### "Authentication failed. Check credentials or provide POD/Token."

✅ The portal login was rejected. Usually this is the WAF CAPTCHA blocking the
login page, not wrong credentials — check the log for
`DEO: WAF captcha challenge received` and refresh the WAF cookie (see
[WAF cookie](#waf-cookie-only-when-the-portal-shows-a-captcha-to-the-server)).
Otherwise verify email/password (and POD/token).

### "Token discovery failed"

✅ Paste the token manually in the configuration (see [Getting the Token](#-getting-the-token-optional)).

### "500 Server Error"

✅ The token may be invalid. Get a fresh one from the browser.

### Sensors have no data

✅ Wait for the first refresh (up to 6 hours) or reload the integration from
Settings → Devices & Services → Distribuție Oltenia → ⋮ → Reload.

---

## ❓ FAQ

### Does the token expire?

**Not normally.** The token contains your account data (POD, address) and stays
valid as long as your account details don't change.

### How often is data refreshed?

**Every 6 hours.** You can change the interval in `__init__.py`
(`update_interval`).

### Does it work for prosumers?

**Yes!** With solar panels you will also get the production sensor.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

## 🤝 Contributing

Contributions are welcome! Open an [Issue](../../issues) or send a [Pull Request](../../pulls).

---

Made with ❤️ for the Home Assistant community
