ALTER TABLE "facturas" ALTER COLUMN "albaran_id" DROP NOT NULL;
--> statement-breakpoint
ALTER TABLE "facturas" ADD COLUMN "cobro_anticipo_id" uuid;
--> statement-breakpoint
ALTER TABLE "facturas" ADD CONSTRAINT "facturas_cobro_anticipo_id_cobros_a_cuenta_id_fk" FOREIGN KEY ("cobro_anticipo_id") REFERENCES "public"."cobros_a_cuenta"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "facturas" ADD CONSTRAINT "facturas_cobro_anticipo_uq" UNIQUE("cobro_anticipo_id");
--> statement-breakpoint
ALTER TABLE "facturas" ADD CONSTRAINT "facturas_origen_check" CHECK (num_nonnulls("facturas"."albaran_id", "facturas"."cobro_anticipo_id") = 1);
--> statement-breakpoint
ALTER TABLE "facturas_lineas" ADD COLUMN "anticipo_factura_id" uuid;
--> statement-breakpoint
ALTER TABLE "facturas_lineas" ADD CONSTRAINT "facturas_lineas_anticipo_factura_id_facturas_id_fk" FOREIGN KEY ("anticipo_factura_id") REFERENCES "public"."facturas"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "facturas_lineas" ADD CONSTRAINT "facturas_lineas_anticipo_uq" UNIQUE("anticipo_factura_id");
--> statement-breakpoint
ALTER TABLE "facturas_lineas" DROP CONSTRAINT "facturas_lineas_check";
--> statement-breakpoint
ALTER TABLE "facturas_lineas" ADD CONSTRAINT "facturas_lineas_check" CHECK ("facturas_lineas"."tipo" IN ('NOTA', 'ARTICULO', 'ESTRUCTURA', 'CERRAMIENTO', 'ANTICIPO')
  AND ("facturas_lineas"."tipo" <> 'NOTA' OR ("facturas_lineas"."cantidad" = 0 AND "facturas_lineas"."total" = 0))
  AND ("facturas_lineas"."tipo" IN ('NOTA', 'ANTICIPO') OR "facturas_lineas"."linea_albaran_id" IS NOT NULL)
  AND ("facturas_lineas"."tipo" = 'ANTICIPO' OR "facturas_lineas"."anticipo_factura_id" IS NULL)
  AND ("facturas_lineas"."tipo" <> 'ANTICIPO' OR ("facturas_lineas"."codigo" IS NOT DISTINCT FROM 'CAC' AND "facturas_lineas"."linea_albaran_id" IS NULL
    AND "facturas_lineas"."cantidad" IN (1, -1) AND ("facturas_lineas"."cantidad" = -1) = ("facturas_lineas"."anticipo_factura_id" IS NOT NULL))));
--> statement-breakpoint
ALTER TABLE "pedidos_lineas" DROP CONSTRAINT "pedidos_lineas_check";
--> statement-breakpoint
ALTER TABLE "pedidos_lineas" ADD CONSTRAINT "pedidos_lineas_check" CHECK ("pedidos_lineas"."tipo" IN ('NOTA', 'ARTICULO', 'ESTRUCTURA', 'CERRAMIENTO')
  AND ("pedidos_lineas"."tipo" <> 'NOTA' OR ("pedidos_lineas"."cantidad" = 0 AND "pedidos_lineas"."total" = 0))
  AND ("pedidos_lineas"."tipo" = 'NOTA' OR "pedidos_lineas"."linea_presupuesto_id" IS NOT NULL OR ("pedidos_lineas"."tipo" = 'ARTICULO' AND "pedidos_lineas"."pvp_manual")));
--> statement-breakpoint
ALTER TABLE "albaranes_lineas" DROP CONSTRAINT "albaranes_lineas_check";
--> statement-breakpoint
ALTER TABLE "albaranes_lineas" ADD CONSTRAINT "albaranes_lineas_check" CHECK ("albaranes_lineas"."tipo" IN ('NOTA', 'ARTICULO', 'ESTRUCTURA', 'CERRAMIENTO')
  AND ("albaranes_lineas"."tipo" <> 'NOTA' OR ("albaranes_lineas"."cantidad" = 0 AND "albaranes_lineas"."total" = 0))
  AND ("albaranes_lineas"."tipo" = 'NOTA' OR "albaranes_lineas"."linea_presupuesto_id" IS NOT NULL OR ("albaranes_lineas"."tipo" = 'ARTICULO' AND "albaranes_lineas"."pvp_manual" AND "albaranes_lineas"."linea_pedido_id" IS NOT NULL)));
