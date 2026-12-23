/**
 * TransferResultCard — pantalla de confirmación tras crear una orden por
 * transferencia bancaria (datos de la cuenta a la que transferir).
 */

import Link from "next/link";
import { formatCurrency } from "@/lib/utils";

export interface TransferResult {
  order_code: string;
  total: number;
  message: string;
  bank_details: {
    bank_name: string | null;
    bank_account: string | null;
    bank_account_holder: string | null;
    bank_account_ci: string | null;
  };
}

export function TransferResultCard({ result }: { result: TransferResult }) {
  const { bank_details } = result;
  const hasBankDetails =
    bank_details.bank_name || bank_details.bank_account || bank_details.bank_account_holder;

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12 bg-gray-50">
      <div className="w-full max-w-md bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Pedido {result.order_code} creado
        </h1>
        <p className="text-gray-600 mb-4">{result.message}</p>
        <p className="text-lg font-bold text-gray-900 mb-6">
          Total a transferir: {formatCurrency(result.total)}
        </p>

        {hasBankDetails ? (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-left space-y-1 mb-6">
            {bank_details.bank_name && (
              <p>
                <span className="font-semibold">Banco:</span> {bank_details.bank_name}
              </p>
            )}
            {bank_details.bank_account && (
              <p>
                <span className="font-semibold">Cuenta:</span> {bank_details.bank_account}
              </p>
            )}
            {bank_details.bank_account_holder && (
              <p>
                <span className="font-semibold">Titular:</span> {bank_details.bank_account_holder}
              </p>
            )}
            {bank_details.bank_account_ci && (
              <p>
                <span className="font-semibold">CI:</span> {bank_details.bank_account_ci}
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
            El vendedor todavía no cargó los datos bancarios en el panel de admin — te va a
            contactar para coordinarlos.
          </p>
        )}

        <Link href="/orders" className="text-forest-900 hover:underline font-semibold">
          Ver mis pedidos
        </Link>
      </div>
    </div>
  );
}
