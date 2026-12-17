---
title: "How to Test Proxy Speed and Latency for Browser Profiles"
description: Learn how to test proxy speed and latency with curl and a browser speed test, read each timing, compare proxies fairly and spot what is slowing a profile.
seoTitle: How to Test Proxy Speed and Latency
author: Oscar Odero
date: 2026-12-17
---
A proxy can connect perfectly and still make every page crawl. "Slow" can mean a long wait before anything appears, poor download speed, uneven response times or requests that fail now and then. Each has a different cause, so measure them separately. This guide shows how to do that with tools you can run on Windows.

## How do you test proxy speed and latency?

**To test a proxy, time ten or more requests through it with curl, note the success rate and the middle time to first byte, then run a browser speed test inside the profile.** Repeat the same tests without the proxy to get a baseline. The difference between the two shows what the proxy adds.

## Latency, speed and reliability are different things

| Measure | What it tells you | Matters most for |
|---|---|---|
| Latency | How long you wait for a response | Clicking through pages, logins, dashboards |
| Throughput (speed) | How much data arrives per second | Video, uploads, large downloads |
| Jitter | How much latency varies between requests | Calls, live tools, consistent behaviour |
| Success rate | How many requests complete | Everything |

A connection with high bandwidth can still feel slow. A web page needs many small exchanges, and each one pays the delay again. Cloudflare's analysis of [home internet performance](https://ghost.blog.cloudflare.com/making-home-internet-faster/) explains why extra bandwidth often does little for page loading while lower latency does.

## Before you test: set up a fair comparison

- Close downloads, cloud sync and video calls.
- Use the same computer and network for every test.
- Test each proxy against the same web address, close together in time.
- Record your direct connection first, with no proxy.

If the proxy does not connect at all, fix that first with our [proxy troubleshooting guide](/blog/proxy-not-working-browser-profile-connection-errors-fix).

## Test proxy latency with curl

Curl can report how long each stage of a request took. Open PowerShell and type `curl.exe`, not `curl`, so Windows runs the real program. Replace the host, port and login with your own.

```
curl.exe -x http://HOST:PORT -U 'USER:PASS' -s -o NUL -w 'code=%{http_code} connect=%{time_connect} tls=%{time_appconnect} first_byte=%{time_starttransfer} total=%{time_total}\n' https://example.com
```

For a SOCKS5 proxy, change the proxy address to `socks5h://HOST:PORT`. For a baseline, remove the `-x` and `-U` parts.

### What the timings mean

The times are in seconds, and each one is counted from the start of the request. They follow curl's [write-out variables](https://android.googlesource.com/platform/external/curl/+/011325ff2/docs/cmdline-opts/write-out.md).

| Value | What it covers | If it is high |
|---|---|---|
| `connect` | Reaching the proxy | The proxy is far away or your route to it is poor |
| `tls` | The secure connection to the website, through the proxy | The path beyond the proxy is slow |
| `first_byte` | Waiting until the response starts | The proxy or the website is slow to respond |
| `total` | The whole request | Compare with `first_byte`; a big gap points to transfer speed |

A `code` of 200 means the test page loaded. A 407 means the proxy rejected your login, which our [proxy authentication guide](/blog/proxy-authentication-password-vs-ip-whitelisting) covers.

## Repeat the test: one result is not enough

This PowerShell script sends ten requests, then shows the success count, median, fastest and slowest time to first byte.

```
$r = 1..10 | ForEach-Object { curl.exe -x http://HOST:PORT -U 'USER:PASS' -s -o NUL --max-time 30 -w '%{http_code} %{time_starttransfer}' https://example.com }
$ok = @($r | Where-Object { $_ -like '200 *' } | ForEach-Object { [double]($_ -split ' ')[1] } | Sort-Object)
"Successful: $($ok.Count) of 10"
"Median: $($ok[[math]::Floor($ok.Count / 2)])  Fastest: $($ok[0])  Slowest: $($ok[-1])"
```

The median is the middle result, so one freak delay does not distort it. A wide gap between fastest and slowest suggests jitter or an overloaded proxy. For an important decision, run twenty or thirty requests at different times of day.

## Test download and upload speed inside the profile

Curl shows how quickly the proxy responds. To see how much data it can carry, launch the browser profile that uses the proxy and open the [Cloudflare speed test](https://speed.cloudflare.com). Its [measurement engine](https://npmjs.com/package/@cloudflare/speedtest) reports download, upload, latency and jitter, including latency while the connection is busy.

First confirm that the profile shows the proxy's IP address, or you may be measuring your own connection. A speed test can use a lot of data, which matters on plans billed by the gigabyte.

## How to read your results

There is no single "good" number, because distance, proxy type and the website all affect it. Judge each proxy against your baseline and your task. As a loose reference for websites, Google's [web.dev guidance](https://web.dev/articles/ttfb) calls a time to first byte of 0.8 seconds or less good for page navigation. That target is for site owners, not a proxy standard.

Here is an illustration with made-up figures:

| Test | Success | Median first byte | Download |
|---|---|---|---|
| No proxy | 10 of 10 | 0.3 s | 40 Mbps |
| Proxy A | 10 of 10 | 0.9 s | 18 Mbps |
| Proxy B | 7 of 10 | 0.6 s | 30 Mbps |

Proxy B looks faster, but three failed requests in ten make Proxy A the safer choice for account work.

## Why is my proxy slow, and what can you do?

- **Distance.** Traffic detours through the proxy's location. Choose a server near the website or near you, within the location your work requires.
- **Shared load.** Busy proxies slow down and vary. Public ones are especially uneven, as our [free vs paid proxy comparison](/blog/free-vs-paid-proxies-for-browser-profiles) explains.
- **Proxy type.** Networks behave differently. See [residential vs datacenter proxies](/blog/residential-vs-datacenter-proxies-for-browser-profiles).
- **Extra layers.** A VPN running under the proxy adds another detour. Test with it off.
- **Protocol.** If your provider offers both, test [HTTP and SOCKS5](/blog/http-vs-socks5-proxy-browser-profiles) rather than assuming one is faster.

Speed is only one test. A fast address with a poor history can still cause trouble, so also [check its IP reputation](/blog/proxy-ip-reputation-check-flagged-blacklisted).

## Testing proxies in VertexStealth

[VertexStealth](/) lets you assign a separate proxy to each profile and run a connection test before launch. A passing test shows the proxy answers. Use the steps above to measure how well it performs, then keep a note beside each profile name: date, median, success rate and download speed. See [multi-profile management](/multi-profile-management) for how profiles are organised.

The speeds on our [free proxy list](/free-proxy-list) are measured from our servers, so yours will differ.

## Frequently asked questions

### What is a good latency for a proxy?

It depends on distance and task. Compare with your direct connection, and prefer a proxy with steady times and no failures over one that is only occasionally fast.

### Can I test a proxy with ping?

Not properly. Ping does not send traffic through your proxy settings, so it only measures the network path to a host, and many servers ignore it. Time a real request with curl instead.

### Does a proxy always slow down browsing?

It adds an extra step, so it often does. The size of the delay depends on location, load and network quality.

### How often should I retest a proxy?

Test before first use, when pages feel slower and after your provider changes the address or server.

## Sources and further reading

- [curl write-out variables](https://android.googlesource.com/platform/external/curl/+/011325ff2/docs/cmdline-opts/write-out.md), curl project documentation.
- [Cloudflare speed test engine](https://npmjs.com/package/@cloudflare/speedtest), Cloudflare.
- [Making home internet faster](https://ghost.blog.cloudflare.com/making-home-internet-faster/), Cloudflare Blog.
- [Time to First Byte](https://web.dev/articles/ttfb), web.dev.

Use proxies only for lawful work and follow each website's rules and our [acceptable use policy](/acceptable-use). Start at the [VertexStealth homepage](/).
