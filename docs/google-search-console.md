# Google Search Console · ADMulti (ADM-0001)

The property `https://admulti.com.br/` was verified by its owner on 19/12/2026; the sitemap was processed with 21 discovered URLs. The portal shows metrics only after a successful live Search Console API response. The Google Cloud console was inaccessible from the automated browser (HTTP 403), so the following is a **pending** setup, not a claim that it has been completed.

## One-time configuration (no long-lived private key)

1. In Google Cloud, create a project dedicated to ADMulti Analytics without enabling billing. If Google asks to enable a paid service, stop and verify before accepting. Open Cloud Shell in that project. Do not generate a service-account key.
2. Confirm the Vercel project's OpenID Connect settings: enabled, team issuer `https://oidc.vercel.com/stmacoli-6392s-projects`, default audience `https://vercel.com/stmacoli-6392s-projects`. Do not change an existing issuer without reviewing other integrations that depend on it.
3. Run these commands **only in the intended Google Cloud project**. Replace the first value with the ID of your newly created dedicated project (not the display name). These commands create a restricted federation, not a key or broadly privileged account. Stop if any command fails; no billing activation or automatic cleanup.

```bash
set -e
PROJECT_ID="YOUR_ADMULTI_GOOGLE_CLOUD_PROJECT_ID"
PROJECT_NUMBER="$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')"
test -n "$PROJECT_NUMBER"
POOL="admulti-vercel"
PROVIDER="admulti-prod"
SA="admulti-gsc@${PROJECT_ID}.iam.gserviceaccount.com"
SUB="owner:stmacoli-6392s-projects:project:v0-landing-page-adm-ulti:environment:production"

gcloud services enable searchconsole.googleapis.com iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com --project="$PROJECT_ID"

gcloud iam service-accounts create admulti-gsc --project="$PROJECT_ID" --display-name="ADMulti Search Console (read-only)"
gcloud iam workload-identity-pools create "$POOL" --project="$PROJECT_ID" --location=global --display-name="ADMulti Vercel"
gcloud iam workload-identity-pools providers create-oidc "$PROVIDER" \
  --project="$PROJECT_ID" --location=global --workload-identity-pool="$POOL" \
  --display-name="ADMulti production only" \
  --issuer-uri="https://oidc.vercel.com/stmacoli-6392s-projects" \
  --allowed-audiences="https://vercel.com/stmacoli-6392s-projects" \
  --attribute-mapping="google.subject=assertion.sub" \
  --attribute-condition="assertion.sub == '$SUB' && assertion.owner_id == 'team_nwy1O43u3CEQsaz38r438h4m' && assertion.project_id == 'prj_N5kj5m6tszjEjQ2gvCvut6HKAxZE' && assertion.environment == 'production'"

gcloud iam service-accounts add-iam-policy-binding "$SA" --project="$PROJECT_ID" \
  --role="roles/iam.workloadIdentityUser" \
  --member="principal://iam.googleapis.com/projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/${POOL}/subject/${SUB}"

printf '\nADMULTI_GSC_WIF_AUDIENCE=//iam.googleapis.com/projects/%s/locations/global/workloadIdentityPools/%s/providers/%s\nADMULTI_GSC_SERVICE_ACCOUNT=%s\n' "$PROJECT_NUMBER" "$POOL" "$PROVIDER" "$SA"
```

4. In Search Console, select the verified URL-prefix property exactly as above. Settings → Users and permissions → Add user: paste the service-account email from the script; choose **Restricted**. Do not give the service account owner/full permissions or project-level roles. The scope used at runtime is `webmasters.readonly`.
5. Set only the two output configuration values on the Vercel project, as server-side environment variables for production only. Redeploy. These are nonsecret identifiers, not passwords or tokens. Do not add them as `NEXT_PUBLIC_*`, or set them in development/preview.
6. Sign in to the existing ADMulti client portal, verify the API status and compare 7/30/90-day values to the original property. For today/new property the Google report may not have finalized data. Only the API success path may show connected.

No Supabase schema, login, DNS, event retention or other properties are changed. The portal gets aggregate search data on demand with a 15-minute per-instance cache; queries and URLs are never logged. Totals and breakdowns are separate API queries, final data only, dates in Pacific time. The search data is not filtered by physical card or QR/NFC channel. To revoke integration, remove the restricted user from Search Console and disable the provider; do not remove verified ownership.

References:
- https://vercel.com/docs/oidc/gcp
- https://vercel.com/docs/oidc/reference
- https://cloud.google.com/iam/docs/workload-identity-federation-with-deployment-pipelines
- https://developers.google.com/webmaster-tools/v1/searchanalytics/query
- https://support.google.com/webmasters/answer/7687615
