set -eo pipefail
node build.cjs
(cd dist && zip -q -9 ../release/Prop-Panic-Phase-12-Vercel.zip *)
zip -9 -q -r release/Prop-Panic-Phase-12-Source.zip src cat-tests.mjs cat-browser.cjs hunts-tests.mjs phase11-browser.cjs import-bank.py demo.cjs league-browser.cjs script-tests.cjs bank-tests.mjs league-tests.mjs package.json scene.mjs build.cjs bake.sh bake.cpp README.md walk.mjs clearance.mjs loop.cjs view.cjs mobile.cjs qa.cjs qa-game.cjs served.cjs disguise.cjs contact.cjs film.cjs ai-tests.mjs hunt-test.cjs run-round.cjs shots.cjs station-shots.cjs station-browser.cjs station-tests.mjs trick-*.cjs trick-tests.mjs recess-*.cjs recess-tests.mjs portraits.cjs controls-browser.cjs layout-browser.cjs corner-tests.mjs front-browser.cjs collection-tests.mjs pack.sh
for f in release/*.zip;do unzip -tq "$f";done
mkdir -p verify/source verify/hosted
unzip -oq release/*Source.zip -d verify/source
unzip -oq release/*Vercel.zip -d verify/hosted
(cd verify/source && node build.cjs)
diff -rq verify/source/dist verify/hosted
cmp verify/source/release/Prop-Panic-Phase-12.html release/Prop-Panic-Phase-12.html
if [[ "${SKIP_FILM_CHECK:-0}" != 1 ]]; then ffmpeg -xerror -v error -i release/*.mp4 -f null -; fi
ls -lh release
cd verify/source
node bank-tests.mjs
node league-tests.mjs
node collection-tests.mjs
node corner-tests.mjs
node recess-tests.mjs
node ai-tests.mjs
node hunts-tests.mjs
node cat-tests.mjs
node station-tests.mjs
node trick-tests.mjs
node clearance.mjs |tail -1
if [[ "${SKIP_BROWSER_CHECKS:-0}" == 1 ]]; then exit 0; fi
node served.cjs league-browser.cjs
node served.cjs cat-browser.cjs
node served.cjs phase11-browser.cjs
node served.cjs front-browser.cjs
node served.cjs controls-browser.cjs
node served.cjs recess-browser.cjs
