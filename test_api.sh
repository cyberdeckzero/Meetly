#!/bin/bash

echo "=== Testing API with transcript.pdf ==="
echo ""

echo "1. Testing health endpoint..."
curl -s http://localhost:3001/health | jq . 2>/dev/null || echo "Failed"
echo ""

echo "2. Testing PDF upload..."
echo "Uploading transcript.pdf..."
response=$(curl -s -X POST http://localhost:3001/meetings \
  -F "file=@transcript.pdf" \
  -w "\n%{http_code}" 2>&1)

# Separate response body and status code
http_code=$(echo "$response" | tail -1)
body=$(echo "$response" | sed '$d')

echo "HTTP Status: $http_code"
echo "Response:"
echo "$body" | jq . 2>/dev/null || echo "$body"

