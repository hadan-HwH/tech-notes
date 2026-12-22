#!/usr/bin/env bash
# 빌드 → S3 → CloudFront 캐시 비우기.
# 값은 환경 변수로 받는다: S3_BUCKET, CLOUDFRONT_DISTRIBUTION_ID (AWS_PROFILE 은 있으면 쓴다)
# 커밋 안 된 변경이 같이 올라가지 않게, 작업 트리가 깨끗할 때만 올린다.
set -euo pipefail
cd "$(dirname "$0")/.."

: "${S3_BUCKET:?S3_BUCKET 을 정한다}"
: "${CLOUDFRONT_DISTRIBUTION_ID:?CLOUDFRONT_DISTRIBUTION_ID 를 정한다}"

if [ -n "$(git status --porcelain)" ]; then
  echo "커밋 안 된 변경이 있다 - 커밋한 뒤 올린다" >&2
  exit 1
fi

npm run build

# 이름에 해시가 붙은 파일은 1년, 나머지(HTML · XML · 폰트 · 그림)는 매번 새로 확인
aws s3 sync dist/_astro "s3://$S3_BUCKET/_astro" --delete \
  --cache-control "public, max-age=31536000, immutable"
aws s3 sync dist "s3://$S3_BUCKET" --delete --exclude "_astro/*" \
  --cache-control "public, max-age=0, must-revalidate"

aws cloudfront create-invalidation --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" --paths "/*" \
  --query Invalidation.Id --output text
echo "올림: $(git log -1 --format=%h)"
