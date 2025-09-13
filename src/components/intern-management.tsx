
"use client";

import { useState, useEffect } from 'react';
import QRCode from 'qrcode.react';
import { useInternData } from '@/context/intern-data-context';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Plus, Upload, Edit, Trash2, QrCode, Download, Loader2 } from 'lucide-react';
import type { Intern, Batch } from '@/lib/types';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

// Helper function to generate QR code data URL
const generateQRDataURL = (intern: Intern, batch: Batch) => {
  const qrValue = JSON.stringify({ internId: intern.id, batchId: batch.id, name: intern.name });
  return `https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(qrValue)}`;
};


export default function InternManagement() {
  const { batches, setBatches } = useInternData();
  const { toast } = useToast();

  const [openBatches, setOpenBatches] = useState<string[]>([]);
  const [isAddBatchOpen, setIsAddBatchOpen] = useState(false);
  const [isEditBatchOpen, setIsEditBatchOpen] = useState(false);
  const [isAddInternOpen, setIsAddInternOpen] = useState(false);
  const [isEditInternOpen, setIsEditInternOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isQrCodeOpen, setIsQrCodeOpen] = useState(false);

  const [currentBatch, setCurrentBatch] = useState<Batch | null>(null);
  const [currentIntern, setCurrentIntern] = useState<Intern | null>(null);
  const [newBatchName, setNewBatchName] = useState('');
  const [newInternData, setNewInternData] = useState<Partial<Intern>>({ id: '', name: '', email: '', phone: '' });
  const [selectedBatchForImport, setSelectedBatchForImport] = useState<string>('');
  
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  useEffect(() => {
    // If an intern is selected for QR code view, generate the URL.
    if (isQrCodeOpen && currentIntern && currentBatch) {
      if (currentIntern.qrCode) {
        setQrCodeUrl(currentIntern.qrCode);
      } else {
        const newQrCode = generateQRDataURL(currentIntern, currentBatch);
        setQrCodeUrl(newQrCode);
        // Update the state so we don't regenerate it next time
        setBatches(prevBatches => {
          return prevBatches.map(batch => {
            if (batch.id === currentBatch.id) {
              return {
                ...batch,
                interns: batch.interns.map(intern => {
                  if (intern.id === currentIntern.id) {
                    return { ...intern, qrCode: newQrCode };
                  }
                  return intern;
                })
              };
            }
            return batch;
          });
        });
        setCurrentIntern(prev => prev ? { ...prev, qrCode: newQrCode } : null);
      }
    }
  }, [isQrCodeOpen, currentIntern, currentBatch, setBatches]);


  const handleToggleBatch = (batchId: string) => {
    setOpenBatches(prev => 
      prev.includes(batchId) 
        ? prev.filter(id => id !== batchId) 
        : [...prev, batchId]
    );
  };

  const handleAddBatch = () => {
    if (!newBatchName.trim()) {
      toast({ variant: 'destructive', title: 'Error', description: 'Batch name cannot be empty.' });
      return;
    }
    const newBatch: Batch = {
      id: `B${String(batches.length + 1).padStart(2, '0')}`,
      name: newBatchName,
      interns: [],
    };
    setBatches(prev => [...prev, newBatch]);
    toast({ title: 'Success', description: `Batch "${newBatchName}" created.` });
    setNewBatchName('');
    setIsAddBatchOpen(false);
  };

  const handleEditBatch = () => {
    if (!currentBatch || !newBatchName.trim()) {
       toast({ variant: 'destructive', title: 'Error', description: 'Batch name cannot be empty.' });
       return;
    }
    setBatches(prev => prev.map(b => b.id === currentBatch.id ? { ...b, name: newBatchName } : b));
    toast({ title: 'Success', description: `Batch "${newBatchName}" updated.` });
    setIsEditBatchOpen(false);
    setCurrentBatch(null);
    setNewBatchName('');
  }
  
  const handleDeleteBatch = (batchId: string) => {
    setBatches(prev => prev.filter(b => b.id !== batchId));
    toast({ title: 'Success', description: 'Batch deleted.' });
  }

  const handleAddIntern = () => {
    if (!currentBatch) return;
    if (!newInternData.id || !newInternData.name || !newInternData.email) {
         toast({ variant: 'destructive', title: 'Error', description: 'Intern ID, Name, and Email are required.' });
         return;
    }
    
    const internWithQR: Intern = {
        ...newInternData,
        id: newInternData.id!,
        name: newInternData.name!,
        email: newInternData.email!,
        phone: newInternData.phone || '',
    };
    internWithQR.qrCode = generateQRDataURL(internWithQR, currentBatch);
    
    setBatches(prev => prev.map(b => b.id === currentBatch.id ? { ...b, interns: [...b.interns, internWithQR] } : b));
    toast({ title: 'Success', description: `Intern "${newInternData.name}" added to ${currentBatch.name}.` });
    setIsAddInternOpen(false);
    setCurrentBatch(null);
    setNewInternData({ id: '', name: '', email: '', phone: '' });
  }

  const handleEditIntern = () => {
    if (!currentBatch || !currentIntern) return;
     if (!newInternData.name || !newInternData.email) {
         toast({ variant: 'destructive', title: 'Error', description: 'Intern Name and Email are required.' });
         return;
    }
    
    const updatedIntern: Intern = {
      ...currentIntern,
      ...newInternData,
      name: newInternData.name!,
      email: newInternData.email!,
      phone: newInternData.phone || '',
    };
    updatedIntern.qrCode = generateQRDataURL(updatedIntern, currentBatch);
    
    setBatches(prev => prev.map(b => b.id === currentBatch.id ? { ...b, interns: b.interns.map(s => s.id === currentIntern.id ? updatedIntern : s) } : b));
    toast({ title: 'Success', description: `Intern "${newInternData.name}" updated.` });
    setIsEditInternOpen(false);
    setCurrentBatch(null);
    setCurrentIntern(null);
    setNewInternData({ id: '', name: '', email: '', phone: '' });
  }
  
  const handleDeleteIntern = (batchId: string, internId: string) => {
    setBatches(prev => prev.map(b => b.id === batchId ? { ...b, interns: b.interns.filter(s => s.id !== internId) } : b));
    toast({ title: 'Success', description: 'Intern deleted.' });
  }

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const batch = batches.find(b => b.id === selectedBatchForImport);
    if (file && batch) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json: any[] = XLSX.utils.sheet_to_json(worksheet);
        
        const newInterns: Intern[] = json.map((row: any) => ({
            id: String(row['Intern ID'] || ''),
            name: String(row['Intern Name'] || ''),
            email: String(row['Email'] || ''),
            phone: String(row['Phone'] || '')
        }))
        .filter(s => s.id && s.name && s.email)
        .map(intern => ({
            ...intern,
            qrCode: generateQRDataURL(intern, batch)
        }));

        if (newInterns.length > 0) {
            setBatches(prev => prev.map(b => b.id === selectedBatchForImport ? {...b, interns: [...b.interns, ...newInterns]} : b));
            toast({ title: 'Import Successful', description: `${newInterns.length} interns imported to batch.` });
            setIsImportOpen(false);
            setSelectedBatchForImport('');
        } else {
             toast({ variant: 'destructive', title: 'Import Failed', description: 'No valid intern data found in the file. Make sure columns are named "Intern ID", "Intern Name", "Email", and "Phone".' });
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
        toast({ variant: 'destructive', title: 'Error', description: 'Please select a batch first.' });
    }
  };

  const openQrDialog = (intern: Intern, batch: Batch) => {
    setCurrentIntern(intern);
    setCurrentBatch(batch);
    setIsQrCodeOpen(true);
  };
  
  const handleDownloadAllQRs = async (batch: Batch) => {
    setIsDownloadingPdf(true);
    toast({
      title: 'Generating PDF...',
      description: 'This may take a moment for large batches.',
    });

    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const margin = 10;
    const cardWidth = (pdfWidth - 3 * margin) / 2;
    const cardHeight = 80;
    let x = margin;
    let y = margin;
    let pageCount = 1;

    // Create a container for rendering QR cards off-screen
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.left = '-9999px';
    document.body.appendChild(container);

    for (let i = 0; i < batch.interns.length; i++) {
        const intern = batch.interns[i];

        if (y + cardHeight > pdfHeight - margin) {
          pdf.addPage();
          pageCount++;
          y = margin;
          x = margin;
        }

        const cardElement = document.createElement('div');
        cardElement.style.width = '400px';
        cardElement.style.padding = '16px';
        cardElement.style.border = '1px solid #ccc';
        cardElement.style.fontFamily = 'Inter, sans-serif';
        cardElement.style.backgroundColor = 'white';
        cardElement.style.color = 'black';

        const qrValue = JSON.stringify({ internId: intern.id, batchId: batch.id, name: intern.name });
        const qrCanvas = await new Promise<HTMLCanvasElement>(resolve => {
            const canvas = document.createElement('canvas');
            QRCode.render({ value: qrValue, size: 100 }, canvas, (err) => {
                if (err) console.error(err);
                resolve(canvas);
            });
        });
        
        const qrCodeDataUrl = qrCanvas.toDataURL('image/png');

        cardElement.innerHTML = `
            <div style="display: flex; align-items: center; gap: 16px;">
                <img src="${qrCodeDataUrl}" alt="QR Code" style="width: 80px; height: 80px;" />
                <div style="font-size: 14px;">
                    <p style="font-weight: bold; font-size: 16px; margin: 0;">${intern.name}</p>
                    <p style="margin: 4px 0;">ID: ${intern.id}</p>
                    <p style="margin: 0;">Batch: ${batch.name}</p>
                </div>
            </div>
        `;

        container.appendChild(cardElement);

        const canvas = await html2canvas(cardElement, { scale: 2 });
        const imgData = canvas.toDataURL('image/png');

        pdf.addImage(imgData, 'PNG', x, y, cardWidth, cardHeight);
        
        if (x + cardWidth < pdfWidth - margin) {
            x += cardWidth + margin;
        } else {
            x = margin;
            y += cardHeight + margin;
        }

        container.removeChild(cardElement);
    }
    
    document.body.removeChild(container);
    pdf.save(`${batch.name.replace(/\s/g, '_')}_QR_Codes.pdf`);

    toast({
        title: 'PDF Downloaded',
        description: 'The QR codes have been successfully exported.',
    });
    setIsDownloadingPdf(false);
  };


  return (
    <>
    <Card className="card-interactive w-full">
      <CardHeader>
        <div className="flex justify-between items-center">
            <div>
                <CardTitle>Intern Management</CardTitle>
                <CardDescription>Add, edit, or remove batches and interns.</CardDescription>
            </div>
            <div className="flex gap-2">
                <Dialog open={isAddBatchOpen} onOpenChange={setIsAddBatchOpen}>
                    <DialogTrigger asChild>
                        <Button className="button-interactive"><Plus /> Add Batch</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add New Batch</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <Label htmlFor="batch-name">Batch Name</Label>
                            <Input id="batch-name" value={newBatchName} onChange={e => setNewBatchName(e.target.value)} placeholder="e.g., Computer Science 2024" />
                        </div>
                        <DialogFooter>
                            <Button onClick={handleAddBatch}>Create Batch</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
                 <Dialog open={isImportOpen} onOpenChange={setIsImportOpen}>
                    <DialogTrigger asChild>
                        <Button variant="outline" className="button-interactive"><Upload /> Import from Excel</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Import Interns from Excel</DialogTitle>
                            <DialogDescription>Select a batch and an Excel file (.xlsx) to import interns. The file must contain columns: 'Intern ID', 'Intern Name', 'Email', and 'Phone'.</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <Label htmlFor="batch-select-import">Target Batch</Label>
                            <Select value={selectedBatchForImport} onValueChange={setSelectedBatchForImport}>
                                <SelectTrigger id="batch-select-import">
                                    <SelectValue placeholder="Select a batch" />
                                </SelectTrigger>
                                <SelectContent>
                                    {batches.map(batch => <SelectItem key={batch.id} value={batch.id}>{batch.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            <Label htmlFor="file-upload">Excel File</Label>
                            <Input id="file-upload" type="file" accept=".xlsx" onChange={handleFileImport} />
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <Accordion type="multiple" className="w-full" value={openBatches} onValueChange={setOpenBatches}>
          {batches.map(batch => (
            <AccordionItem value={batch.id} key={batch.id}>
              <div className="flex items-center justify-between w-full">
                <AccordionTrigger className="flex-grow justify-start text-left">
                  <div className="flex items-center gap-4">
                    <span className="font-medium">{batch.name} ({batch.interns.length} {batch.interns.length === 1 ? 'intern' : 'interns'})</span>
                  </div>
                </AccordionTrigger>
                <div className="flex-shrink-0 pr-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleBatch(batch.id);
                    }}
                  >
                    {openBatches.includes(batch.id) ? 'Close' : 'Open'}
                  </Button>
                </div>
              </div>
              <AccordionContent>
                <div className="flex justify-end gap-2 mb-4">
                    <Button size="sm" variant="outline" onClick={() => handleDownloadAllQRs(batch)} disabled={isDownloadingPdf}>
                      {isDownloadingPdf ? <Loader2 className="animate-spin" /> : <Download />}
                      Download QRs (PDF)
                    </Button>
                    <Dialog open={isAddInternOpen && currentBatch?.id === batch.id} onOpenChange={(open) => { if(!open) setCurrentBatch(null); setIsAddInternOpen(open);}}>
                         <DialogTrigger asChild>
                            <Button size="sm" onClick={() => setCurrentBatch(batch)}><Plus />Add Intern</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader><DialogTitle>Add Intern to {batch.name}</DialogTitle></DialogHeader>
                            <div className="grid gap-4 py-4">
                                <Label htmlFor="intern-id">Intern ID</Label><Input id="intern-id" value={newInternData.id || ''} onChange={e => setNewInternData({...newInternData, id: e.target.value})} />
                                <Label htmlFor="intern-name">Name</Label><Input id="intern-name" value={newInternData.name || ''} onChange={e => setNewInternData({...newInternData, name: e.target.value})} />
                                <Label htmlFor="intern-email">Email</Label><Input id="intern-email" type="email" value={newInternData.email || ''} onChange={e => setNewInternData({...newInternData, email: e.target.value})} />
                                <Label htmlFor="intern-phone">Phone</Label><Input id="intern-phone" value={newInternData.phone || ''} onChange={e => setNewInternData({...newInternData, phone: e.target.value})} />
                            </div>
                            <DialogFooter><Button onClick={handleAddIntern}>Add Intern</Button></DialogFooter>
                        </DialogContent>
                    </Dialog>
                    <Dialog open={isEditBatchOpen && currentBatch?.id === batch.id} onOpenChange={(open) => { if(!open) { setCurrentBatch(null); setNewBatchName('') }; setIsEditBatchOpen(open)}}>
                        <DialogTrigger asChild>
                            <Button size="sm" variant="outline" onClick={() => { setCurrentBatch(batch); setNewBatchName(batch.name) }}><Edit /> Edit Batch</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader><DialogTitle>Edit Batch Name</DialogTitle></DialogHeader>
                             <div className="grid gap-4 py-4">
                                <Label htmlFor="batch-name-edit">Batch Name</Label>
                                <Input id="batch-name-edit" value={newBatchName} onChange={e => setNewBatchName(e.target.value)} />
                            </div>
                            <DialogFooter><Button onClick={handleEditBatch}>Save Changes</Button></DialogFooter>
                        </DialogContent>
                    </Dialog>
                    <Button size="sm" variant="destructive" onClick={() => handleDeleteBatch(batch.id)}><Trash2 /> Delete Batch</Button>
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {batch.interns.map(intern => (
                      <TableRow key={intern.id}>
                        <TableCell>{intern.id}</TableCell>
                        <TableCell>{intern.name}</TableCell>
                        <TableCell>{intern.email}</TableCell>
                        <TableCell>{intern.phone}</TableCell>
                        <TableCell className="text-right space-x-2">
                           <Button size="sm" variant="outline" onClick={() => openQrDialog(intern, batch)}><QrCode className="h-4 w-4 mr-2" />QR</Button>
                           <Dialog open={isEditInternOpen && currentIntern?.id === intern.id} onOpenChange={(open) => { if(!open) { setCurrentIntern(null); setNewInternData({ id: '', name: '', email: '', phone: '' }); } setIsEditInternOpen(open);}}>
                                <DialogTrigger asChild>
                                    <Button size="sm" variant="outline" onClick={() => { setCurrentBatch(batch); setCurrentIntern(intern); setNewInternData(intern); }}><Edit className="h-4 w-4 mr-2" />Edit</Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader><DialogTitle>Edit {intern.name}</DialogTitle></DialogHeader>
                                    <div className="grid gap-4 py-4">
                                        <Label htmlFor="intern-id-edit">Intern ID</Label><Input id="intern-id-edit" value={newInternData.id || ''} disabled />
                                        <Label htmlFor="intern-name-edit">Name</Label><Input id="intern-name-edit" value={newInternData.name || ''} onChange={e => setNewInternData({...newInternData, name: e.target.value})} />
                                        <Label htmlFor="intern-email-edit">Email</Label><Input id="intern-email-edit" type="email" value={newInternData.email || ''} onChange={e => setNewInternData({...newInternData, email: e.target.value})} />
                                        <Label htmlFor="intern-phone-edit">Phone</Label><Input id="intern-phone-edit" value={newInternData.phone || ''} onChange={e => setNewInternData({...newInternData, phone: e.target.value})} />
                                    </div>
                                    <DialogFooter><Button onClick={handleEditIntern}>Save Changes</Button></DialogFooter>
                                </DialogContent>
                            </Dialog>
                          <Button size="sm" variant="destructive" onClick={() => handleDeleteIntern(batch.id, intern.id)}><Trash2 className="h-4 w-4 mr-2"/>Delete</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {batch.interns.length === 0 && <p className="text-center text-muted-foreground py-4">No interns in this batch yet.</p>}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        {batches.length === 0 && <p className="text-center text-muted-foreground py-8">No batches found. Click "Add Batch" to get started.</p>}
      </CardContent>
    </Card>
      {currentIntern && currentBatch && (
        <Dialog open={isQrCodeOpen} onOpenChange={setIsQrCodeOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{currentIntern.name}'s QR Code</DialogTitle>
              <DialogDescription>
                Scan this code to mark attendance.
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col items-center justify-center p-4">
              {qrCodeUrl ? (
                <>
                  <img src={qrCodeUrl} alt={`${currentIntern.name}'s QR Code`} width={256} height={256} />
                   <div className="mt-4 text-center">
                    <p className="font-bold">{currentIntern.name}</p>
                    <p className="text-sm text-muted-foreground">ID: {currentIntern.id}</p>
                    <p className="text-sm text-muted-foreground">Batch: {currentBatch.name}</p>
                  </div>
                </>
              ) : (
                <p>Generating QR Code...</p>
              )}
            </div>
             <DialogFooter>
                <Button onClick={() => setIsQrCodeOpen(false)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
