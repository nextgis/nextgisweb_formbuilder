/*** {
    "revision": "57afc01f", "parents": ["559e7a6c"],
    "date": "2026-12-27T20:18:01",
    "message": "Add extra column"
} ***/

ALTER TABLE formbuilder_form ADD COLUMN extra jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE formbuilder_form ALTER COLUMN extra DROP DEFAULT;
