CREATE TABLE "respuestas_operador" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"presupuesto_id" uuid,
	"numero" integer NOT NULL,
	"revision" integer NOT NULL,
	"correcto" boolean NOT NULL,
	"problema" text,
	"solucion" text,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"creado_por" text,
	CONSTRAINT "respuestas_operador_presupuesto_uq" UNIQUE("presupuesto_id"),
	CONSTRAINT "respuestas_operador_problema_check" CHECK ("respuestas_operador"."correcto" or "respuestas_operador"."problema" is not null)
);
--> statement-breakpoint
ALTER TABLE "respuestas_operador" ADD CONSTRAINT "respuestas_operador_presupuesto_id_presupuestos_id_fk" FOREIGN KEY ("presupuesto_id") REFERENCES "public"."presupuestos"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "respuestas_operador" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
DO $$
DECLARE rol text;
BEGIN
  FOREACH rol IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = rol) THEN
      EXECUTE format('REVOKE ALL ON TABLE public.respuestas_operador FROM %I', rol);
    END IF;
  END LOOP;
END $$;
