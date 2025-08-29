-- Custom SQL migration file, put your code below! --

CREATE OR REPLACE FUNCTION notify_user_email_changed()
    RETURNS trigger
    LANGUAGE plpgsql
    AS $$
    BEGIN
      -- Só notifica se email realmente mudou (considera NULL-safe)
      IF (TG_OP = 'UPDATE') AND (NEW.email IS DISTINCT FROM OLD.email) THEN
        PERFORM pg_notify(
          'user_email_changed',
          json_build_object(
            'operation', TG_OP,
            'table', TG_TABLE_NAME,
            'id', NEW.id,
            'old_email', OLD.email,
            'new_email', NEW.email,
            'changed_at', now()
          )::text
        );
      END IF;
      RETURN NEW;
    END;
    $$;

DROP TRIGGER IF EXISTS trg_user_email_changed ON "users";
CREATE TRIGGER trg_user_email_changed
AFTER UPDATE ON "users"
FOR EACH ROW
EXECUTE FUNCTION notify_user_email_changed();