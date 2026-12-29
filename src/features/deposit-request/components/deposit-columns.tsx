import Link from "next/link";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icons } from "@/components/icons";
import type { ApiDataColumn } from "@/components/data-table/api-data-table";
import { adminPhotoUrl } from "@/features/auth/utils/profile-photo";
import { overdraftMoney } from "@/features/agency-overdraft/utils";
import type { DepositRequest, DepositAccount } from "../api/types";
export function depositDate(value?: string | null, time = false) {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("en-GB", {
        timeZone: "Asia/Dhaka",
        day: "2-digit",
        month: "short",
        year: "2-digit",
        ...(time ? { hour: "2-digit", minute: "2-digit" } : {}),
      });
}
function AccountInfo({ account }: { account: DepositAccount | null }) {
  return account ? (
    <div>
      <p className="font-medium">{account.bank_name || account.account_name}</p>
      <p className="text-muted-foreground">{account.account_number || "-"}</p>
      <p className="text-muted-foreground">
        {[account.account_name, account.branch_name]
          .filter(Boolean)
          .join(" / ")}
      </p>
    </div>
  ) : (
    <span>-</span>
  );
}
export function depositColumns({
  canWrite,
  disabled,
  onReview,
  onFile,
}: {
  canWrite: boolean;
  disabled: boolean;
  onReview: (request: DepositRequest) => void;
  onFile: (request: DepositRequest) => void;
}): ApiDataColumn<DepositRequest>[] {
  return [
    { accessorKey: "id", header: "ID", width: 60 },
    {
      id: "agency",
      header: "Agency",
      minWidth: 180,
      cell: (row) =>
        row.agency_info ? (
          <div className="flex items-center gap-2">
            <Avatar className="size-7">
              <AvatarImage src={adminPhotoUrl(row.agency_info.logo)} />
              <AvatarFallback>
                {row.agency_info.name?.slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div>
              <Link
                href={"/dashboard/agency/" + row.agency_info.id}
                className="font-medium text-primary hover:underline"
              >
                {row.agency_info.name}
              </Link>
              {row.agency_info.phone && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <a href={"tel:" + row.agency_info.phone}>
                    {row.agency_info.phone}
                  </a>
                  <a
                    aria-label="WhatsApp agency"
                    href={
                      "https://wa.me/" +
                      row.agency_info.phone.replace(/\D/g, "")
                    }
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Icons.whatsapp className="size-3.5" />
                  </a>
                </div>
              )}
            </div>
          </div>
        ) : (
          "Agency #" + row.agency_id
        ),
    },
    {
      id: "deposit",
      header: "Deposit",
      align: "right",
      cell: (row) => (
        <div>
          <p className="font-medium">{overdraftMoney(row.amount)}</p>
          <p className="capitalize text-muted-foreground">
            {row.deposit_type?.replaceAll("_", " ").toLowerCase()}
          </p>
          {row.reference && (
            <p className="text-muted-foreground">{row.reference}</p>
          )}
        </div>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (row) => (
        <Badge
          variant="outline"
          className={
            row.status === "APPROVED"
              ? "border-success/20 bg-success/10 text-success-foreground"
              : row.status === "REJECTED"
                ? "border-destructive/20 bg-destructive/10 text-destructive"
                : "border-warning/20 bg-warning/10 text-warning-foreground"
          }
        >
          {row.status}
        </Badge>
      ),
    },
    {
      id: "transaction",
      header: "Transaction date",
      cell: (row) => depositDate(row.transaction_date),
    },
    {
      id: "to",
      header: "Deposited to",
      minWidth: 170,
      cell: (row) => <AccountInfo account={row.deposited_to_acc_info} />,
    },
    {
      id: "from",
      header: "Transferred from",
      minWidth: 170,
      cell: (row) => <AccountInfo account={row.transferred_from_acc_info} />,
    },
    {
      id: "cheque",
      header: "Cheque details",
      cell: (row) =>
        row.deposit_type === "CHEQUE" ? (
          <div>
            <p>No: {row.cheque_no || "-"}</p>
            <p>{row.cheque_issued_bank || "-"}</p>
            <p>{depositDate(row.cheque_issued_date)}</p>
          </div>
        ) : (
          "-"
        ),
    },
    {
      id: "notes",
      header: "Remarks / admin note",
      wrap: true,
      minWidth: 180,
      className: "max-w-64",
      cell: (row) => (
        <div>
          <p>{row.remarks || "-"}</p>
          {row.admin_note && (
            <p className="mt-1 text-muted-foreground">
              Admin: {row.admin_note}
            </p>
          )}
        </div>
      ),
    },
    {
      id: "attachment",
      header: "Attachment",
      cell: (row) =>
        row.file ? (
          <Button
            type="button"
            size="xs"
            variant="outline"
            onClick={() => onFile(row)}
          >
            <Icons.page className="size-3" />
            View
          </Button>
        ) : (
          "-"
        ),
    },
    {
      id: "created",
      header: "Created",
      cell: (row) => (
        <div>
          <p>{depositDate(row.created_at, true)}</p>
          <p className="text-muted-foreground">{row.created_by || "-"}</p>
        </div>
      ),
    },
    {
      id: "updated",
      header: "Updated",
      cell: (row) => (
        <div>
          <p>{depositDate(row.updated_at, true)}</p>
          <p className="text-muted-foreground">{row.updated_by || "-"}</p>
        </div>
      ),
    },
    {
      id: "action",
      header: "Action",
      hidden: !canWrite,
      cell: (row) => (
        <Button
          type="button"
          size="xs"
          variant="default"
          disabled={disabled}
          onClick={() => onReview(row)}
        >
          Review
        </Button>
      ),
    },
  ];
}
