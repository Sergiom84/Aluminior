CREATE TABLE "pedidos" (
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
	CONSTRAINT "pedidos_identidad_uq" UNIQUE("serie","numero"),
	CONSTRAINT "pedidos_presupuesto_uq" UNIQUE("presupuesto_id"),
	CONSTRAINT "pedidos_id_presupuesto_uq" UNIQUE("id","presupuesto_id"),
	CONSTRAINT "pedidos_numero_check" CHECK ("pedidos"."numero" % 10000 > 0 AND "pedidos"."numero" / 10000 = EXTRACT(YEAR FROM "pedidos"."fecha")::int % 100),
	CONSTRAINT "pedidos_importes_check" CHECK ("pedidos"."base_imponible" = "pedidos"."subtotal" - "pedidos"."descuento_importe" AND "pedidos"."total" = "pedidos"."base_imponible" + "pedidos"."cuota_iva")
);
--> statement-breakpoint
CREATE TABLE "pedidos_lineas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pedido_id" uuid NOT NULL,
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
	CONSTRAINT "pedidos_lineas_orden_uq" UNIQUE("pedido_id","orden"),
	CONSTRAINT "pedidos_lineas_check" CHECK ("pedidos_lineas"."tipo" IN ('NOTA', 'ARTICULO', 'ESTRUCTURA', 'CERRAMIENTO')
  AND ("pedidos_lineas"."tipo" <> 'NOTA' OR ("pedidos_lineas"."cantidad" = 0 AND "pedidos_lineas"."total" = 0))
  AND ("pedidos_lineas"."tipo" = 'NOTA' OR "pedidos_lineas"."linea_presupuesto_id" IS NOT NULL))
);
--> statement-breakpoint
ALTER TABLE "pedidos" ADD CONSTRAINT "pedidos_presupuesto_id_presupuestos_id_fk" FOREIGN KEY ("presupuesto_id") REFERENCES "public"."presupuestos"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "pedidos" ADD CONSTRAINT "pedidos_cliente_codigo_clientes_codigo_fk" FOREIGN KEY ("cliente_codigo") REFERENCES "public"."clientes"("codigo") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "pedidos_lineas" ADD CONSTRAINT "pedidos_lineas_pedido_id_pedidos_id_fk" FOREIGN KEY ("pedido_id") REFERENCES "public"."pedidos"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "pedidos_lineas" ADD CONSTRAINT "pedidos_lineas_linea_presupuesto_id_lineas_id_fk" FOREIGN KEY ("linea_presupuesto_id") REFERENCES "public"."lineas"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "albaranes" ADD COLUMN "pedido_id" uuid;
--> statement-breakpoint
ALTER TABLE "albaranes_lineas" ADD COLUMN "linea_pedido_id" uuid;
--> statement-breakpoint
ALTER TABLE "cobros_a_cuenta" ADD COLUMN "pedido_id" uuid;
--> statement-breakpoint
ALTER TABLE "albaranes" ADD CONSTRAINT "albaranes_pedido_uq" UNIQUE("pedido_id");
--> statement-breakpoint
ALTER TABLE "albaranes" ADD CONSTRAINT "albaranes_pedido_presupuesto_fk" FOREIGN KEY ("pedido_id","presupuesto_id") REFERENCES "public"."pedidos"("id","presupuesto_id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "albaranes_lineas" ADD CONSTRAINT "albaranes_lineas_linea_pedido_id_pedidos_lineas_id_fk" FOREIGN KEY ("linea_pedido_id") REFERENCES "public"."pedidos_lineas"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "cobros_a_cuenta" ADD CONSTRAINT "cobros_a_cuenta_pedido_id_pedidos_id_fk" FOREIGN KEY ("pedido_id") REFERENCES "public"."pedidos"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "cobros_a_cuenta" DROP CONSTRAINT "cobros_a_cuenta_documento_check";
--> statement-breakpoint
ALTER TABLE "cobros_a_cuenta" ADD CONSTRAINT "cobros_a_cuenta_documento_check" CHECK (num_nonnulls("cobros_a_cuenta"."presupuesto_id", "cobros_a_cuenta"."pedido_id", "cobros_a_cuenta"."albaran_id", "cobros_a_cuenta"."factura_id") = 1);
--> statement-breakpoint
CREATE INDEX "pedidos_lineas_origen_idx" ON "pedidos_lineas" USING btree ("linea_presupuesto_id");
--> statement-breakpoint
CREATE INDEX "albaranes_lineas_pedido_idx" ON "albaranes_lineas" USING btree ("linea_pedido_id");
--> statement-breakpoint
CREATE INDEX "cobros_a_cuenta_pedido_idx" ON "cobros_a_cuenta" USING btree ("pedido_id");
--> statement-breakpoint
ALTER TABLE "pedidos" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "pedidos_lineas" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
DO $$
DECLARE rol text; tabla text;
BEGIN
  FOREACH rol IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = rol) THEN
      FOREACH tabla IN ARRAY ARRAY['pedidos', 'pedidos_lineas'] LOOP
        EXECUTE format('REVOKE ALL ON TABLE public.%I FROM %I', tabla, rol);
      END LOOP;
    END IF;
  END LOOP;
END $$;
