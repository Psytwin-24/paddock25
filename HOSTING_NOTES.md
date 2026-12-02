# Hosting notes: paddock25.com

Observed 30 November 2026 at 15:26 Gulf time (11:26 UTC). Read only. No DNS record, redirect rule, registrar setting or hosting configuration was changed.

## 1. Current state

| Check | Result |
| --- | --- |
| `http://paddock25.com/` | 302 to `https://paddock25-com.l.ink/` |
| `https://paddock25.com/` | 302 to `https://paddock25-com.l.ink/` |
| `https://www.paddock25.com/` | 302 to `https://paddock25-com.l.ink/` |
| Apex A records | 104.21.55.200, 172.67.172.164 |
| Name servers | liz.ns.cloudflare.com, ethan.ns.cloudflare.com |
| Redirect response | served through Cloudflare, `cf-cache-status: DYNAMIC` |
| Destination response | 404 Not Found |
| Destination server | openresty, `x-powered-by: PHP/8.2.35` |
| Destination body | `404` and `Site not configured.` |
| Destination headers | HSTS max age 63072000 with preload, `x-frame-options: deny` |

Commands used:

```sh
curl -sS -o /dev/null -w '%{http_code} %{redirect_url}\n' http://paddock25.com/
curl -sS -o /dev/null -w '%{http_code} %{redirect_url}\n' https://paddock25.com/
curl -sS -o /dev/null -w '%{http_code} %{redirect_url}\n' https://www.paddock25.com/
curl -sS -D - -o /dev/null https://paddock25-com.l.ink/
dig +short paddock25.com A
dig +short paddock25.com NS
```

Note: requests were made through this machine's egress proxy, so the reported remote IP for HTTPS is the proxy. The DNS answers and Cloudflare headers are unchanged by that.

## 2. What this means

- The domain is registered and resolving.
- DNS is managed at Cloudflare.
- Every host variant, apex and www, on both HTTP and HTTPS, is redirected to `paddock25-com.l.ink`.
- That destination is a third party landing host. It is not a paddock25 server, and it currently returns a 404 page reading "Site not configured".
- The redirect is therefore active and intact, but it points at nothing useful. The brief's description of a page showing "404" and "Site not configured" matches exactly.

The redirect could be implemented as a Cloudflare redirect rule, a Cloudflare Worker, or a registrar forwarding setting. This was not determined from outside, and it should be checked in the Cloudflare dashboard before any cutover.

## 3. What is not known

These must be confirmed by the founder or the account holder before a release:

- which registrar holds the domain, and who controls the account
- which Cloudflare account and zone hold the DNS, and who has edit access
- whether the `l.ink` redirect is a page rule, a redirect rule, a worker, or registrar forwarding
- whether any email is configured on the domain (MX, SPF, DKIM, DMARC), which must not be disturbed
- whether the current HSTS preload setting is intentional, because it forces HTTPS for all subdomains

## 4. Cutover notes for an approved release

Do not start until the founder approves publication and the receiving system for forms exists.

1. Snapshot the current zone: export DNS records, screenshot the redirect rules and any worker routes. Store the snapshot with this project.
2. Confirm the target host. The static site is plain HTML, CSS and JS with no build step, so it can be served from any static host or a small VPS.
3. Stage the site on a temporary hostname, for example `preview.paddock25.com`, with its own certificate. Verify every page there first.
4. Lower the TTL on the apex and www records to 300 seconds at least 24 hours before the change.
5. Point the apex and www records at the new host. Keep the www to apex redirect if the host does not serve both.
6. Remove or disable the `l.ink` redirect only after the new host answers correctly on both hostnames.
7. Verify from outside the network: status codes, page titles, certificate issuer and expiry, form posts, and that `noindex` is still present while the preview is private.
8. Keep the old snapshot for at least 30 days.

Do not change MX, TXT or any email related records during this work.

## 5. Rollback

If the new host fails after cutover:

1. Restore the DNS records from the snapshot taken in step 1.
2. Re-enable the previous redirect to `https://paddock25-com.l.ink/` if that is how the zone was configured.
3. Purge the Cloudflare cache for the zone.
4. Confirm with `curl` that apex and www return the previous 302.
5. Only then investigate the new host.

Because the previous state was a 404 landing page, rollback restores a broken destination, not a working site. That is still preferable to leaving a half published site live. The practical fallback is to serve a single holding page with the preview notice until the issue is resolved.

## 6. Publication status

Nothing was published. The preview runs locally only:

```sh
cd paddock25/site
python3 -m http.server 8000
```

See `README.md` for the optional local server that also receives form posts.

The site is marked `noindex, nofollow` on every page and should stay that way until the founder approves a public release. Search engines and the general public should not be invited to a preview that makes no offer and holds no assets.