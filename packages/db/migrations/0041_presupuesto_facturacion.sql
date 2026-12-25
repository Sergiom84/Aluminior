CREATE TABLE "presupuestos_facturacion" (
	"presupuesto_id" uuid PRIMARY KEY NOT NULL,
	"con_factura" boolean NOT NULL
);
--> statement-breakpoint
ALTER TABLE "presupuestos_facturacion" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "presupuestos_facturacion" ADD CONSTRAINT "presupuestos_facturacion_presupuesto_id_presupuestos_id_fk" FOREIGN KEY ("presupuesto_id") REFERENCES "public"."presupuestos"("id") ON DELETE cascade ON UPDATE no action;
