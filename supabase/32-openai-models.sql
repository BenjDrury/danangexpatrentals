-- Allow more (cheap) OpenAI models for structuring; default to gpt-4.1-mini.
alter table public.scrape_settings drop constraint if exists scrape_settings_openai_model_check;
alter table public.scrape_settings
  add constraint scrape_settings_openai_model_check
  check (openai_model in ('gpt-4o-mini', 'gpt-4.1-mini', 'gpt-5-mini', 'gpt-4o'));
alter table public.scrape_settings alter column openai_model set default 'gpt-4.1-mini';
update public.scrape_settings set openai_model = 'gpt-4.1-mini' where id = 1 and openai_model = 'gpt-4o-mini';
