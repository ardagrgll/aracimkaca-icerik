#!/usr/bin/env bash
# aracımkaça — günlük blog yazılarını GitHub'dan alıp siteye yayınlar ve Google/Bing'e bildirir.
# Kurulum (bir kez):  bash /root/hemenfiyatal/icerik.sh kur
set -e
REPO=https://github.com/ardagrgll/aracimkaca-icerik.git
R=/root/aracimkaca-icerik; S=/root/hemenfiyatal/site
KEY=hf376f4950ffa8d0799c028730743b
if [ "$1" = "kur" ]; then
  command -v git >/dev/null || (apt-get update -qq && apt-get install -y -qq git)
  [ -d $R/.git ] || git clone -q $REPO $R
  cp -a $R/site/. $S/
  ( crontab -l 2>/dev/null | grep -v icerik.sh; echo "7 * * * * /root/hemenfiyatal/icerik.sh >> /var/log/aracimkaca-icerik.log 2>&1" ) | crontab -
  echo "Tamam: içerik otomasyonu kuruldu, sunucu saatte bir yeni yazıları kontrol edecek."; exit 0
fi
[ -d $R/.git ] || git clone -q $REPO $R
cd $R; OLD=$(git rev-parse HEAD); git pull -q --ff-only; NEW=$(git rev-parse HEAD)
[ "$OLD" = "$NEW" ] && exit 0
cp -a $R/site/. $S/
U=$(git diff --name-only $OLD $NEW -- site/blog | grep '\.html$' | sed 's#^site/#https://aracimkaca.com/#;s/.*/"&"/' | paste -sd, -)
U="$U${U:+,}\"https://aracimkaca.com/blog/\",\"https://aracimkaca.com/\""
curl -s -o /dev/null -w "$(date '+%F %T') yeni içerik, IndexNow: %{http_code}\n" -X POST https://api.indexnow.org/indexnow -H "Content-Type: application/json; charset=utf-8" -d "{\"host\":\"aracimkaca.com\",\"key\":\"$KEY\",\"keyLocation\":\"https://aracimkaca.com/$KEY.txt\",\"urlList\":[$U]}"
