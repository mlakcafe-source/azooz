import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Download, Shield, Upload } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { PaymentDetailsDialog } from "@/components/PaymentDetailsDialog";
import { PaymentExportDialog } from "@/components/PaymentExportDialog";
import { PaymentEditDialog } from "@/components/PaymentEditDialog";
import { BackupDialog } from "@/components/BackupDialog";
import { ImportDialog } from "@/components/ImportDialog";
import { PasswordDialog } from "@/components/PasswordDialog";
import { GroupedPaymentCard } from "@/components/GroupedPaymentCard";
import { useToast } from "@/components/ui/use-toast";

export default function Payments() {
    const { payments, contracts, clients, properties, currency, confirmPayment, updatePayment, updateContract } = useApp();
    const { toast } = useToast();
    const [searchParams] = useSearchParams();
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedPayment, setSelectedPayment] = useState(null);
    const [editingPayment, setEditingPayment] = useState(null);
    const [showPasswordDialog, setShowPasswordDialog] = useState(false);
    const [showExportDialog, setShowExportDialog] = useState(false);
    const [showBackupDialog, setShowBackupDialog] = useState(false);
    const [showImportDialog, setShowImportDialog] = useState(false);
    const [pendingAction, setPendingAction] = useState<{ type: string; payment: any } | null>(null);
    const [filterStatus, setFilterStatus] = useState<string>("all");

    useEffect(() => {
        const filter = searchParams.get('filter');
        if (filter === 'pending') {
            setFilterStatus('pending');
            toast({
                title: "المدفوعات المعلقة",
                description: "تم عرض المدفوعات المعلقة فقط",
            });
        }
    }, [searchParams, toast]);

    const currencySymbols = {
        SAR: "ر.س",
        USD: "$",
        EUR: "€",
        AED: "د.إ"
    };

    const getClientName = (contractId: number) => {
        const contract = contracts.find(c => c.id === contractId);
        if (!contract) return "عقد غير موجود";
        const client = clients.find(c => c.id === contract.clientId);
        return client ? client.name : "عميل غير موجود";
    };

    const getPropertyName = (contractId: number) => {
        const contract = contracts.find(c => c.id === contractId);
        if (!contract) return "عقار غير محدد";
        const property = properties.find(p => p.id === contract.propertyId);
        return property ? property.name : "عقار غير موجود";
    };

    const filteredPayments = payments.filter(payment => {
        const clientName = getClientName(payment.contractId);
        const matchesSearch = clientName.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filterStatus === "all" || payment.status === filterStatus;
        return matchesSearch && matchesFilter;
    });

    // تجميع الدفعات حسب العقد
    const groupedPayments = filteredPayments.reduce((acc, payment) => {
        const contractId = payment.contractId;
        if (!acc[contractId]) {
            acc[contractId] = [];
        }
        acc[contractId].push(payment);
        return acc;
    }, {} as Record<number, typeof filteredPayments>);

    const handleView = (payment: any) => {
        setSelectedPayment(payment);
    };

    const handleEdit = (payment: any) => {
        setEditingPayment(payment);
    };

    const handleConfirmPayment = (payment: any) => {
        setPendingAction({ type: 'confirm', payment });
        setShowPasswordDialog(true);
    };

    const handlePasswordConfirm = () => {
        if (pendingAction?.type === 'confirm') {
            confirmPayment(pendingAction.payment.id);
            toast({
                title: "تم التأكيد",
                description: "تم تأكيد الدفع بنجاح",
            });
        } else if (pendingAction?.type === 'edit') {
            // سيتم تعديل الدفعة مباشرة
            updatePayment(pendingAction.payment.id, pendingAction.payment);
            recalcTotalForContract(pendingAction.payment.contractId);
            toast({
                title: "تم تعديل الدفعة",
                description: "تم تحديث الدفعة بنجاح",
            });
        }
        setPendingAction(null);
    };

    // إعادة حساب المبلغ الكلي للعقد بعد تعديل دفعة
    const recalcTotalForContract = (contractId: number) => {
        const contractPayments = payments.filter(p => p.contractId === contractId);
        const totalPaid = contractPayments.reduce((sum, p) => sum + p.amount, 0);
        updateContract(contractId, { totalPaid });
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">المدفوعات</h1>
                    <p className="text-muted-foreground">إدارة مدفوعات الإيجارات</p>
                </div>
                <div className="flex gap-2">
                    <Button
                        onClick={() => setShowExportDialog(true)}
                        variant="outline"
                    >
                        <Download className="h-4 w-4 mr-1" />
                        تصدير
                    </Button>
                    <Button
                        onClick={() => setShowBackupDialog(true)}
                        variant="outline"
                    >
                        <Shield className="h-4 w-4 mr-1" />
                        نسخ احتياطي
                    </Button>
                    <Button
                        onClick={() => setShowImportDialog(true)}
                        variant="outline"
                    >
                        <Upload className="h-4 w-4 mr-1" />
                        استيراد
                    </Button>
                </div>
            </div>

            {/* Search and Filter */}
            <Card className="shadow-soft">
                <CardContent className="p-6">
                    <div className="flex gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="البحث في المدفوعات..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="px-3 py-2 border border-border rounded-md bg-background"
                        >
                            <option value="all">جميع المدفوعات</option>
                            <option value="pending">معلق</option>
                            <option value="paid">مدفوع</option>
                            <option value="overdue">متأخر</option>
                        </select>
                    </div>
                </CardContent>
            </Card>

            {/* Grouped Payments */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Object.entries(groupedPayments).map(([contractId, contractPayments]) => (
                    <GroupedPaymentCard
                        key={contractId}
                        contractId={parseInt(contractId)}
                        clientName={getClientName(parseInt(contractId))}
                        propertyName={getPropertyName(parseInt(contractId))}
                        payments={contractPayments}
                        currency={currency}
                        currencySymbols={currencySymbols}
                        onViewPayment={handleView}
                        onEditPayment={(payment) => {
                            setEditingPayment(payment);
                            setPendingAction({ type: 'edit', payment });
                        }}
                        onConfirmPayment={handleConfirmPayment}
                    />
                ))}
            </div>

            {Object.keys(groupedPayments).length === 0 && (
                <div className="text-center py-12">
                    <p className="text-muted-foreground">لا توجد مدفوعات مطابقة للبحث</p>
                </div>
            )}

            {/* Payment Details Dialog */}
            {selectedPayment && (
                <PaymentDetailsDialog
                    payment={selectedPayment}
                    onClose={() => setSelectedPayment(null)}
                />
            )}

            {/* Export Dialog */}
            <PaymentExportDialog
                open={showExportDialog}
                onClose={() => setShowExportDialog(false)}
            />

            {/* Backup Dialog */}
            <BackupDialog
                open={showBackupDialog}
                onClose={() => setShowBackupDialog(false)}
                section="payments"
            />

            {/* Import Dialog */}
            <ImportDialog
                open={showImportDialog}
                onClose={() => setShowImportDialog(false)}
                section="payments"
            />

            {/* Payment Edit Dialog */}
            <PaymentEditDialog
                payment={editingPayment}
                open={!!editingPayment}
                onClose={() => setEditingPayment(null)}
            />

            {/* Password Dialog */}
            <PasswordDialog
                open={showPasswordDialog}
                onClose={() => {
                    setShowPasswordDialog(false);
                    setPendingAction(null);
                }}
                onConfirm={handlePasswordConfirm}
                title="تأكيد كلمة المرور"
                description="يرجى إدخال كلمة المرور للمتابعة"
            />
        </div>
    );
}
