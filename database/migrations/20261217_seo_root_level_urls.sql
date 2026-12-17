-- Move SEO landing pages to their root-level public URLs while retaining legacy redirects.
UPDATE seo_landing_pages
   SET canonical_url = regexp_replace(canonical_url, '^((https?://[^/]+)?)/landing/([^/?#]+)/?$', '\1/\3')
 WHERE canonical_url ~* '^((https?://[^/]+)?)/landing/[^/?#]+/?$';

UPDATE seo_records
   SET page_path = regexp_replace(page_path, '^/landing/', '/')
 WHERE entity_type = 'PAGE' AND page_path LIKE '/landing/%';

UPDATE seo_records
   SET live_fields = jsonb_set(
         live_fields,
         '{canonicalUrl}',
         to_jsonb(regexp_replace(live_fields->>'canonicalUrl', '/landing/([^/?#]+)/?$', '/\1')),
         FALSE
       )
 WHERE entity_type = 'PAGE'
   AND live_fields ? 'canonicalUrl'
   AND live_fields->>'canonicalUrl' ~* '^https?://[^/]+/landing/[^/?#]+/?$';
