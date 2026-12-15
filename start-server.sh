#!/bin/bash

set -e

cd "$(dirname "$0")"

echo "Starting Comic Finder..."
echo "URL: http://localhost:8000/"
echo "Press Control+C to stop the server."
echo

exec python3 -m http.server 8000 --bind 127.0.0.1
