CREATE TABLE "cobros_a_cuenta" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"presupuesto_id" uuid,
	"albaran_id" uuid,
	"factura_id" uuid,
	"fecha" date NOT NULL,
	"importe" numeric(14, 2) NOT NULL,
	"origen_id" uuid,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"creado_por" text,
	CONSTRAINT "cobros_a_cuenta_origen_uq" UNIQUE("origen_id"),
	CONSTRAINT "cobros_a_cuenta_documento_check" CHECK (num_nonnulls("cobros_a_cuenta"."presupuesto_id", "cobros_a_cuenta"."albaran_id", "cobros_a_cuenta"."factura_id") = 1),
	CONSTRAINT "cobros_a_cuenta_importe_check" CHECK ("cobros_a_cuenta"."importe" > 0)
);
--> statement-breakpoint
CREATE TABLE "facturas_vencimientos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"factura_id" uuid NOT NULL,
	"orden" integer NOT NULL,
	"fecha" date NOT NULL,
	"importe" numeric(14, 2) NOT NULL,
	CONSTRAINT "facturas_vencimientos_orden_uq" UNIQUE("factura_id","orden")
);
--> statement-breakpoint
ALTER TABLE "cobros_a_cuenta" ADD CONSTRAINT "cobros_a_cuenta_presupuesto_id_presupuestos_id_fk" FOREIGN KEY ("presupuesto_id") REFERENCES "public"."presupuestos"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "cobros_a_cuenta" ADD CONSTRAINT "cobros_a_cuenta_albaran_id_albaranes_id_fk" FOREIGN KEY ("albaran_id") REFERENCES "public"."albaranes"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "cobros_a_cuenta" ADD CONSTRAINT "cobros_a_cuenta_factura_id_facturas_id_fk" FOREIGN KEY ("factura_id") REFERENCES "public"."facturas"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "cobros_a_cuenta" ADD CONSTRAINT "cobros_a_cuenta_origen_id_cobros_a_cuenta_id_fk" FOREIGN KEY ("origen_id") REFERENCES "public"."cobros_a_cuenta"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "facturas_vencimientos" ADD CONSTRAINT "facturas_vencimientos_factura_id_facturas_id_fk" FOREIGN KEY ("factura_id") REFERENCES "public"."facturas"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "cobros_a_cuenta_presupuesto_idx" ON "cobros_a_cuenta" USING btree ("presupuesto_id");
--> statement-breakpoint
CREATE INDEX "cobros_a_cuenta_albaran_idx" ON "cobros_a_cuenta" USING btree ("albaran_id");
--> statement-breakpoint
CREATE INDEX "cobros_a_cuenta_factura_idx" ON "cobros_a_cuenta" USING btree ("factura_id");
--> statement-breakpoint
INSERT INTO "facturas_vencimientos" ("factura_id", "orden", "fecha", "importe")
SELECT "id", 1, "fecha" + 1, "total" FROM "facturas";
--> statement-breakpoint
ALTER TABLE "cobros_a_cuenta" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "facturas_vencimientos" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
DO $$
DECLARE rol text; tabla text;
BEGIN
  FOREACH rol IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = rol) THEN
      FOREACH tabla IN ARRAY ARRAY['cobros_a_cuenta', 'facturas_vencimientos'] LOOP
        EXECUTE format('REVOKE ALL ON TABLE public.%I FROM %I', tabla, rol);
      END LOOP;
    END IF;
  END LOOP;
END $$;
