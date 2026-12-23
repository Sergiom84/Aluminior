CREATE TABLE "albaranes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"serie" text DEFAULT 'A' NOT NULL,
	"numero" integer NOT NULL,
	"fecha" date NOT NULL,
	"presupuesto_id" uuid NOT NULL,
	"cliente_codigo" text,
	"cliente_nombre" text NOT NULL,
	"cliente_nif" text,
	"cliente_direccion" text,
	"cliente_cp" text,
	"cliente_poblacion" text,
	"cliente_provincia" text,
	"cliente_pais" text,
	"obra" text,
	"tarifa" integer NOT NULL,
	"forma_pago" text,
	"subtotal" numeric(14, 2) NOT NULL,
	"descuento_porc" numeric(5, 2) DEFAULT '0' NOT NULL,
	"descuento_importe" numeric(14, 2) DEFAULT '0' NOT NULL,
	"base_imponible" numeric(14, 2) NOT NULL,
	"tipo_iva" numeric(5, 2) NOT NULL,
	"cuota_iva" numeric(14, 2) NOT NULL,
	"total" numeric(14, 2) NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"creado_por" text,
	CONSTRAINT "albaranes_identidad_uq" UNIQUE("serie","numero"),
	CONSTRAINT "albaranes_presupuesto_uq" UNIQUE("presupuesto_id"),
	CONSTRAINT "albaranes_numero_check" CHECK ("albaranes"."numero" % 10000 > 0 AND "albaranes"."numero" / 10000 = EXTRACT(YEAR FROM "albaranes"."fecha")::int % 100),
	CONSTRAINT "albaranes_importes_check" CHECK ("albaranes"."base_imponible" = "albaranes"."subtotal" - "albaranes"."descuento_importe" AND "albaranes"."total" = "albaranes"."base_imponible" + "albaranes"."cuota_iva")
);
--> statement-breakpoint
CREATE TABLE "albaranes_lineas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"albaran_id" uuid NOT NULL,
	"linea_presupuesto_id" uuid,
	"orden" integer NOT NULL,
	"tipo" text NOT NULL,
	"codigo" text,
	"referencia" text,
	"descripcion" text NOT NULL,
	"ancho_mm" double precision,
	"alto_mm" double precision,
	"cantidad" numeric(10, 2) NOT NULL,
	"precio_unitario" numeric(12, 4) NOT NULL,
	"descuento" numeric(5, 2) DEFAULT '0' NOT NULL,
	"descuento_2" numeric(5, 2) DEFAULT '0' NOT NULL,
	"total" numeric(14, 2) NOT NULL,
	"pvp_manual" boolean DEFAULT false NOT NULL,
	CONSTRAINT "albaranes_lineas_orden_uq" UNIQUE("albaran_id","orden"),
	CONSTRAINT "albaranes_lineas_check" CHECK ("albaranes_lineas"."tipo" IN ('NOTA', 'ARTICULO', 'ESTRUCTURA', 'CERRAMIENTO')
  AND ("albaranes_lineas"."tipo" <> 'NOTA' OR ("albaranes_lineas"."cantidad" = 0 AND "albaranes_lineas"."total" = 0))
  AND ("albaranes_lineas"."tipo" = 'NOTA' OR "albaranes_lineas"."linea_presupuesto_id" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "facturas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"serie" text DEFAULT 'A' NOT NULL,
	"numero" integer NOT NULL,
	"fecha" date NOT NULL,
	"albaran_id" uuid NOT NULL,
	"cliente_codigo" text NOT NULL,
	"cliente_nombre" text NOT NULL,
	"cliente_nif" text,
	"cliente_direccion" text,
	"cliente_cp" text,
	"cliente_poblacion" text,
	"cliente_provincia" text,
	"cliente_pais" text,
	"obra" text,
	"tarifa" integer NOT NULL,
	"forma_pago" text,
	"subtotal" numeric(14, 2) NOT NULL,
	"descuento_porc" numeric(5, 2) DEFAULT '0' NOT NULL,
	"descuento_importe" numeric(14, 2) DEFAULT '0' NOT NULL,
	"base_imponible" numeric(14, 2) NOT NULL,
	"tipo_iva" numeric(5, 2) NOT NULL,
	"cuota_iva" numeric(14, 2) NOT NULL,
	"total" numeric(14, 2) NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"creado_por" text,
	CONSTRAINT "facturas_identidad_uq" UNIQUE("serie","numero"),
	CONSTRAINT "facturas_albaran_uq" UNIQUE("albaran_id"),
	CONSTRAINT "facturas_numero_check" CHECK ("facturas"."numero" % 10000 > 0 AND "facturas"."numero" / 10000 = EXTRACT(YEAR FROM "facturas"."fecha")::int % 100),
	CONSTRAINT "facturas_importes_check" CHECK ("facturas"."base_imponible" = "facturas"."subtotal" - "facturas"."descuento_importe" AND "facturas"."total" = "facturas"."base_imponible" + "facturas"."cuota_iva")
);
--> statement-breakpoint
CREATE TABLE "facturas_lineas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"factura_id" uuid NOT NULL,
	"linea_albaran_id" uuid,
	"orden" integer NOT NULL,
	"tipo" text NOT NULL,
	"codigo" text,
	"referencia" text,
	"descripcion" text NOT NULL,
	"ancho_mm" double precision,
	"alto_mm" double precision,
	"cantidad" numeric(10, 2) NOT NULL,
	"precio_unitario" numeric(12, 4) NOT NULL,
	"descuento" numeric(5, 2) DEFAULT '0' NOT NULL,
	"descuento_2" numeric(5, 2) DEFAULT '0' NOT NULL,
	"total" numeric(14, 2) NOT NULL,
	"pvp_manual" boolean DEFAULT false NOT NULL,
	CONSTRAINT "facturas_lineas_orden_uq" UNIQUE("factura_id","orden"),
	CONSTRAINT "facturas_lineas_check" CHECK ("facturas_lineas"."tipo" IN ('NOTA', 'ARTICULO', 'ESTRUCTURA', 'CERRAMIENTO')
  AND ("facturas_lineas"."tipo" <> 'NOTA' OR ("facturas_lineas"."cantidad" = 0 AND "facturas_lineas"."total" = 0))
  AND ("facturas_lineas"."tipo" = 'NOTA' OR "facturas_lineas"."linea_albaran_id" IS NOT NULL))
);
--> statement-breakpoint
ALTER TABLE "albaranes" ADD CONSTRAINT "albaranes_presupuesto_id_presupuestos_id_fk" FOREIGN KEY ("presupuesto_id") REFERENCES "public"."presupuestos"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "albaranes" ADD CONSTRAINT "albaranes_cliente_codigo_clientes_codigo_fk" FOREIGN KEY ("cliente_codigo") REFERENCES "public"."clientes"("codigo") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "albaranes_lineas" ADD CONSTRAINT "albaranes_lineas_albaran_id_albaranes_id_fk" FOREIGN KEY ("albaran_id") REFERENCES "public"."albaranes"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "albaranes_lineas" ADD CONSTRAINT "albaranes_lineas_linea_presupuesto_id_lineas_id_fk" FOREIGN KEY ("linea_presupuesto_id") REFERENCES "public"."lineas"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "facturas" ADD CONSTRAINT "facturas_albaran_id_albaranes_id_fk" FOREIGN KEY ("albaran_id") REFERENCES "public"."albaranes"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "facturas" ADD CONSTRAINT "facturas_cliente_codigo_clientes_codigo_fk" FOREIGN KEY ("cliente_codigo") REFERENCES "public"."clientes"("codigo") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "facturas_lineas" ADD CONSTRAINT "facturas_lineas_factura_id_facturas_id_fk" FOREIGN KEY ("factura_id") REFERENCES "public"."facturas"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "facturas_lineas" ADD CONSTRAINT "facturas_lineas_linea_albaran_id_albaranes_lineas_id_fk" FOREIGN KEY ("linea_albaran_id") REFERENCES "public"."albaranes_lineas"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "albaranes_lineas_origen_idx" ON "albaranes_lineas" USING btree ("linea_presupuesto_id");
--> statement-breakpoint
CREATE INDEX "facturas_cliente_idx" ON "facturas" USING btree ("cliente_codigo");
--> statement-breakpoint
CREATE INDEX "facturas_lineas_origen_idx" ON "facturas_lineas" USING btree ("linea_albaran_id");
--> statement-breakpoint
ALTER TABLE "albaranes" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "albaranes_lineas" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "facturas" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "facturas_lineas" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
DO $$
DECLARE rol text; tabla text;
BEGIN
  FOREACH rol IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = rol) THEN
      FOREACH tabla IN ARRAY ARRAY['albaranes', 'albaranes_lineas', 'facturas', 'facturas_lineas'] LOOP
        EXECUTE format('REVOKE ALL ON TABLE public.%I FROM %I', tabla, rol);
      END LOOP;
    END IF;
  END LOOP;
END $$;
