set -e
node scene.mjs
g++ -std=c++17 -fopenmp -O3 -ffast-math bake.cpp -o tracer
time ./tracer "$@"
if [ $# -eq 0 ]; then ffmpeg -y -loglevel error -f rawvideo -pixel_format rgb24 -s 1024x1152 -i floor.raw -frames:v 1 -quality 92 src/floor.webp; fi
