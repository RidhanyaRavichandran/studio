
"use client";

import { useState } from 'react';
import { useStudentData } from '@/context/student-data-context';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Plus, Upload, Edit, Trash2, Rows, Columns } from 'lucide-react';
import type { Student, Batch } from '@/lib/types';
import * as XLSX from 'xlsx';

export default function StudentManagement() {
  const { batches, setBatches } = useStudentData();
  const { toast } = useToast();

  const [openBatches, setOpenBatches] = useState<string[]>([]);
  const [isAddBatchOpen, setIsAddBatchOpen] = useState(false);
  const [isEditBatchOpen, setIsEditBatchOpen] = useState(false);
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [isEditStudentOpen, setIsEditStudentOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const [currentBatch, setCurrentBatch] = useState<Batch | null>(null);
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);
  const [newBatchName, setNewBatchName] = useState('');
  const [newStudentData, setNewStudentData] = useState({ id: '', name: '', email: '', phone: '' });
  const [selectedBatchForImport, setSelectedBatchForImport] = useState<string>('');

  const handleToggleAll = (action: 'open' | 'close') => {
    if (action === 'open') {
      setOpenBatches(batches.map(b => b.id));
    } else {
      setOpenBatches([]);
    }
  };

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
      students: [],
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

  const handleAddStudent = () => {
    if (!currentBatch) return;
    if (!newStudentData.id || !newStudentData.name || !newStudentData.email) {
         toast({ variant: 'destructive', title: 'Error', description: 'Student ID, Name, and Email are required.' });
         return;
    }
    setBatches(prev => prev.map(b => b.id === currentBatch.id ? { ...b, students: [...b.students, newStudentData] } : b));
    toast({ title: 'Success', description: `Student "${newStudentData.name}" added to ${currentBatch.name}.` });
    setIsAddStudentOpen(false);
    setCurrentBatch(null);
    setNewStudentData({ id: '', name: '', email: '', phone: '' });
  }

  const handleEditStudent = () => {
    if (!currentBatch || !currentStudent) return;
     if (!newStudentData.name || !newStudentData.email) {
         toast({ variant: 'destructive', title: 'Error', description: 'Student Name and Email are required.' });
         return;
    }
    setBatches(prev => prev.map(b => b.id === currentBatch.id ? { ...b, students: b.students.map(s => s.id === currentStudent.id ? { ...s, ...newStudentData } : s) } : b));
    toast({ title: 'Success', description: `Student "${newStudentData.name}" updated.` });
    setIsEditStudentOpen(false);
    setCurrentBatch(null);
    setCurrentStudent(null);
    setNewStudentData({ id: '', name: '', email: '', phone: '' });
  }
  
  const handleDeleteStudent = (batchId: string, studentId: string) => {
    setBatches(prev => prev.map(b => b.id === batchId ? { ...b, students: b.students.filter(s => s.id !== studentId) } : b));
    toast({ title: 'Success', description: 'Student deleted.' });
  }

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedBatchForImport) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json: any[] = XLSX.utils.sheet_to_json(worksheet);
        
        const newStudents: Student[] = json.map((row: any) => ({
            id: String(row['Student ID'] || ''),
            name: String(row['Student Name'] || ''),
            email: String(row['Email'] || ''),
            phone: String(row['Phone'] || '')
        })).filter(s => s.id && s.name && s.email);

        if (newStudents.length > 0) {
            setBatches(prev => prev.map(b => b.id === selectedBatchForImport ? {...b, students: [...b.students, ...newStudents]} : b));
            toast({ title: 'Import Successful', description: `${newStudents.length} students imported to batch.` });
            setIsImportOpen(false);
            setSelectedBatchForImport('');
        } else {
             toast({ variant: 'destructive', title: 'Import Failed', description: 'No valid student data found in the file. Make sure columns are named "Student ID", "Student Name", "Email", and "Phone".' });
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
        toast({ variant: 'destructive', title: 'Error', description: 'Please select a batch first.' });
    }
  };

  return (
    <Card className="card-interactive w-full">
      <CardHeader>
        <div className="flex justify-between items-center">
            <div>
                <CardTitle>Student & Batch Management</CardTitle>
                <CardDescription>Add, edit, or remove batches and students.</CardDescription>
            </div>
            <div className="flex gap-2">
                 <Button variant="outline" size="sm" onClick={() => handleToggleAll('open')} disabled={batches.length === 0}>
                    <Rows />
                    Open All
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleToggleAll('close')} disabled={batches.length === 0}>
                    <Columns />
                    Close All
                </Button>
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
                            <DialogTitle>Import Students from Excel</DialogTitle>
                            <DialogDescription>Select a batch and an Excel file (.xlsx) to import students. The file must contain columns: 'Student ID', 'Student Name', 'Email', and 'Phone'.</DialogDescription>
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
              <div className="flex items-center w-full pr-4">
                  <AccordionTrigger className="flex-grow">
                      <div className="flex justify-between items-center w-full">
                          <span className="font-medium">{batch.name}</span>
                          <span className="text-sm text-muted-foreground mr-4">{batch.students.length} student(s)</span>
                      </div>
                  </AccordionTrigger>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleBatch(batch.id);
                    }}
                    className="ml-2"
                  >
                    {openBatches.includes(batch.id) ? 'Close' : 'Open'}
                  </Button>
              </div>
              <AccordionContent>
                <div className="flex justify-end gap-2 mb-4">
                    <Dialog open={isAddStudentOpen && currentBatch?.id === batch.id} onOpenChange={(open) => { if(!open) setCurrentBatch(null); setIsAddStudentOpen(open);}}>
                         <DialogTrigger asChild>
                            <Button size="sm" onClick={() => setCurrentBatch(batch)}><Plus />Add Student</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader><DialogTitle>Add Student to {batch.name}</DialogTitle></DialogHeader>
                            <div className="grid gap-4 py-4">
                                <Label htmlFor="student-id">Student ID</Label><Input id="student-id" value={newStudentData.id} onChange={e => setNewStudentData({...newStudentData, id: e.target.value})} />
                                <Label htmlFor="student-name">Name</Label><Input id="student-name" value={newStudentData.name} onChange={e => setNewStudentData({...newStudentData, name: e.target.value})} />
                                <Label htmlFor="student-email">Email</Label><Input id="student-email" type="email" value={newStudentData.email} onChange={e => setNewStudentData({...newStudentData, email: e.target.value})} />
                                <Label htmlFor="student-phone">Phone</Label><Input id="student-phone" value={newStudentData.phone} onChange={e => setNewStudentData({...newStudentData, phone: e.target.value})} />
                            </div>
                            <DialogFooter><Button onClick={handleAddStudent}>Add Student</Button></DialogFooter>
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
                    {batch.students.map(student => (
                      <TableRow key={student.id}>
                        <TableCell>{student.id}</TableCell>
                        <TableCell>{student.name}</TableCell>
                        <TableCell>{student.email}</TableCell>
                        <TableCell>{student.phone}</TableCell>
                        <TableCell className="text-right space-x-2">
                           <Dialog open={isEditStudentOpen && currentStudent?.id === student.id} onOpenChange={(open) => { if(!open) { setCurrentStudent(null); setNewStudentData({ id: '', name: '', email: '', phone: '' }); } setIsEditStudentOpen(open);}}>
                                <DialogTrigger asChild>
                                    <Button size="sm" variant="outline" onClick={() => { setCurrentBatch(batch); setCurrentStudent(student); setNewStudentData(student); }}><Edit className="h-4 w-4 mr-2" />Edit</Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader><DialogTitle>Edit {student.name}</DialogTitle></DialogHeader>
                                    <div className="grid gap-4 py-4">
                                        <Label htmlFor="student-id-edit">Student ID</Label><Input id="student-id-edit" value={newStudentData.id} disabled />
                                        <Label htmlFor="student-name-edit">Name</Label><Input id="student-name-edit" value={newStudentData.name} onChange={e => setNewStudentData({...newStudentData, name: e.target.value})} />
                                        <Label htmlFor="student-email-edit">Email</Label><Input id="student-email-edit" type="email" value={newStudentData.email} onChange={e => setNewStudentData({...newStudentData, email: e.target.value})} />
                                        <Label htmlFor="student-phone-edit">Phone</Label><Input id="student-phone-edit" value={newStudentData.phone} onChange={e => setNewStudentData({...newStudentData, phone: e.target.value})} />
                                    </div>
                                    <DialogFooter><Button onClick={handleEditStudent}>Save Changes</Button></DialogFooter>
                                </DialogContent>
                            </Dialog>
                          <Button size="sm" variant="destructive" onClick={() => handleDeleteStudent(batch.id, student.id)}><Trash2 className="h-4 w-4 mr-2"/>Delete</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {batch.students.length === 0 && <p className="text-center text-muted-foreground py-4">No students in this batch yet.</p>}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        {batches.length === 0 && <p className="text-center text-muted-foreground py-8">No batches found. Click "Add Batch" to get started.</p>}
      </CardContent>
    </Card>
  );
}

    