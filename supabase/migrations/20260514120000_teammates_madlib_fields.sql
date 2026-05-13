-- Run in Supabase SQL editor (or via migration pipeline) before deploying app changes.
alter table teammates add column if not exists animal text default '';
alter table teammates add column if not exists verb text default '';
alter table teammates add column if not exists goal text default '';
