
"use client";

import { useState, useRef, type ChangeEvent } from "react";
import { PlusCircle, Trash2, UserPlus, Edit, Pencil } from "lucide-react";
import { STUDENTS_DATA } from "@/lib/mock-data";
import type { Student, Batch } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import Image from "next/image";

export default function RosterManagement() {
  const [batches, setBatches] = useState<Batch[]>(STUDENTS_DATA);
  const [newBatchName, setNewBatchName] = useState("");
  
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentId, setNewStudentId] = useState("");
  const [newStudentEmail, setNewStudentEmail] = useState("");
  const [newStudentPhone, setNewStudentPhone] = useState("");
  const [newStudentAvatar, setNewStudentAvatar] = useState<string | null>(null);
  
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [editingStudentBatchId, setEditingStudentBatchId] = useState<string | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);
  const [isEditBatchDialogOpen, setIsEditBatchDialogOpen] = useState(false);
  
  const [deletingBatch, setDeletingBatch] = useState<Batch | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);


  const [selectedBatch, setSelectedBatch] = useState<string>(
    STUDENTS_DATA[0]?.id || ""
  );
  
  const addFileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  const { toast } = useToast();

  const handleAddBatch = () => {
    if (!newBatchName.trim()) {
      toast({
        variant: "destructive",
        title: "Invalid Batch Name",
        description: "Batch name cannot be empty.",
      });
      return;
    }
    const newBatch: Batch = {
      id: `B${String(batches.length + 1).padStart(2, "0")}`,
      name: newBatchName,
      students: [],
    };
    const updatedBatches = [...batches, newBatch];
    setBatches(updatedBatches);
    if (batches.length === 0) {
      setSelectedBatch(newBatch.id);
    }
    setNewBatchName("");
    toast({
      title: "Batch Added",
      description: `Successfully added batch: ${newBatchName}.`,
    });
  };

  const handleEditBatch = (batch: Batch) => {
    setEditingBatch({ ...batch });
    setIsEditBatchDialogOpen(true);
  };

  const handleUpdateBatch = () => {
    if (!editingBatch || !editingBatch.name.trim()) {
        toast({
            variant: "destructive",
            title: "Invalid Batch Name",
            description: "Batch name cannot be empty.",
        });
        return;
    }
    setBatches(batches.map(b => b.id === editingBatch.id ? editingBatch : b));
    toast({
        title: "Batch Updated",
        description: `The batch has been renamed to "${editingBatch.name}".`,
    });
    setIsEditBatchDialogOpen(false);
    setEditingBatch(null);
  }

  const confirmDeleteBatch = (batch: Batch) => {
    setDeletingBatch(batch);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteBatch = () => {
    if (!deletingBatch) return;
    setBatches(batches.filter(b => b.id !== deletingBatch.id));
    toast({
      title: "Batch Deleted",
      description: `The batch "${deletingBatch.name}" has been deleted.`,
    });
    setIsDeleteDialogOpen(false);
    setDeletingBatch(null);
  };
  
  const handleImageChange = (e: ChangeEvent<HTMLInputElement>, callback: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        callback(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddStudent = () => {
    if (!newStudentName.trim() || !newStudentId.trim() || !newStudentEmail.trim() || !newStudentPhone.trim() || !selectedBatch) {
      toast({
        variant: "destructive",
        title: "Invalid Student Details",
        description: "Please fill in all fields and select a batch.",
      });
      return;
    }

    const studentExists = batches.some((b) =>
      b.students.some((s) => s.id === newStudentId)
    );
    if (studentExists) {
      toast({
        variant: "destructive",
        title: "Student ID exists",
        description: "A student with this ID already exists.",
      });
      return;
    }

    const newStudent: Student = {
      id: newStudentId.toUpperCase(),
      name: newStudentName,
      email: newStudentEmail,
      phone: newStudentPhone,
      avatarUrl: newStudentAvatar || `https://picsum.photos/seed/${newStudentId}/100/100`,
    };

    setBatches(
      batches.map((batch) =>
        batch.id === selectedBatch
          ? { ...batch, students: [...batch.students, newStudent] }
          : batch
      )
    );
    setNewStudentName("");
    setNewStudentId("");
    setNewStudentEmail("");
    setNewStudentPhone("");
    setNewStudentAvatar(null);
    if (addFileInputRef.current) {
        addFileInputRef.current.value = "";
    }
    toast({
      title: "Student Added",
      description: `Successfully added ${newStudentName} to the selected batch.`,
    });
  };
  
  const handleEditStudent = (student: Student, batchId: string) => {
    setEditingStudent({ ...student });
    setEditingStudentBatchId(batchId);
    setIsEditDialogOpen(true);
  };

  const handleUpdateStudent = () => {
    if (!editingStudent || !editingStudentBatchId) return;

    setBatches(batches.map(batch => {
        if (batch.id === editingStudentBatchId) {
            return {
                ...batch,
                students: batch.students.map(s => s.id === editingStudent.id ? editingStudent : s)
            }
        }
        return batch;
    }));

    toast({
        title: "Student Updated",
        description: `${editingStudent.name}'s details have been updated.`,
    });
    
    // Close and reset dialog state
    setIsEditDialogOpen(false);
    setEditingStudent(null);
    setEditingStudentBatchId(null);
     if (editFileInputRef.current) {
        editFileInputRef.current.value = "";
    }
  };


  const handleDeleteStudent = (batchId: string, studentId: string) => {
    setBatches(
      batches.map((batch) =>
        batch.id === batchId
          ? {
              ...batch,
              students: batch.students.filter(
                (student) => student.id !== studentId
              ),
            }
          : batch
      )
    );
    toast({
      title: "Student Deleted",
      description: "The student has been removed from the batch.",
    });
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-6">
        <Card className="card-interactive">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Roster Management</CardTitle>
              <CardDescription>
                Manage student batches and their details.
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="button-interactive">
                    <PlusCircle /> Add Batch
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Batch</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="batchName" className="text-right">
                        Batch Name
                      </Label>
                      <Input
                        id="batchName"
                        value={newBatchName}
                        onChange={(e) => setNewBatchName(e.target.value)}
                        className="col-span-3"
                        placeholder="e.g., Batch C - Morning"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button onClick={handleAddBatch} className="button-interactive">Add Batch</Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" disabled={batches.length === 0} className="button-interactive">
                    <UserPlus /> Add Student
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Student</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label className="text-right">Photo</Label>
                        <div className="col-span-3 flex items-center gap-4">
                            <Avatar className="h-16 w-16">
                                <AvatarImage src={newStudentAvatar || `https://picsum.photos/seed/placeholder/100/100`} alt="New Student" />
                                <AvatarFallback>??</AvatarFallback>
                            </Avatar>
                            <Input 
                                id="studentPhoto"
                                type="file"
                                accept="image/*"
                                ref={addFileInputRef}
                                onChange={(e) => handleImageChange(e, setNewStudentAvatar)}
                                className="col-span-3"
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="studentId" className="text-right">
                        Student ID
                      </Label>
                      <Input
                        id="studentId"
                        value={newStudentId}
                        onChange={(e) => setNewStudentId(e.target.value)}
                        className="col-span-3"
                        placeholder="e.g., S016"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="studentName" className="text-right">
                        Student Name
                      </Label>
                      <Input
                        id="studentName"
                        value={newStudentName}
                        onChange={(e) => setNewStudentName(e.target.value)}
                        className="col-span-3"
                        placeholder="e.g., John Doe"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="studentEmail" className="text-right">
                        Email
                      </Label>
                      <Input
                        id="studentEmail"
                        value={newStudentEmail}
                        onChange={(e) => setNewStudentEmail(e.target.value)}
                        className="col-span-3"
                        type="email"
                        placeholder="e.g., john.doe@example.com"
                      />
                    </div>
                     <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="studentPhone" className="text-right">
                        Phone
                      </Label>
                      <Input
                        id="studentPhone"
                        value={newStudentPhone}
                        onChange={(e) => setNewStudentPhone(e.target.value)}
                        className="col-span-3"
                        type="tel"
                        placeholder="e.g., 555-1234"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="batch" className="text-right">
                        Batch
                      </Label>
                      <Select onValueChange={setSelectedBatch} value={selectedBatch}>
                        <SelectTrigger className="col-span-3">
                          <SelectValue placeholder="Select a batch" />
                        </SelectTrigger>
                        <SelectContent>
                          {batches.map((batch) => (
                            <SelectItem key={batch.id} value={batch.id}>
                              {batch.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button onClick={handleAddStudent} className="button-interactive">Add Student</Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {batches.length > 0 ? (
              <Accordion
                type="single"
                collapsible
                defaultValue={batches[0]?.id}
              >
                {batches.map((batch) => (
                  <AccordionItem value={batch.id} key={batch.id}>
                    <div className="flex items-center w-full">
                        <AccordionTrigger className="text-lg font-medium flex-1">
                            {batch.name} ({batch.students.length} students)
                        </AccordionTrigger>
                        <div className="flex gap-1 ml-2">
                           <Button variant="ghost" size="icon" onClick={() => handleEditBatch(batch)}>
                                <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => confirmDeleteBatch(batch)}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                        </div>
                    </div>
                    <AccordionContent>
                      <div className="rounded-lg border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="w-[100px]">ID</TableHead>
                              <TableHead>Name</TableHead>
                              <TableHead>Email</TableHead>
                              <TableHead>Phone</TableHead>
                              <TableHead className="text-right">
                                Actions
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {batch.students.length > 0 ? (
                              batch.students.map((student) => (
                                <TableRow key={student.id} className="table-row-interactive">
                                  <TableCell className="font-medium">
                                    {student.id}
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-3">
                                      <Avatar>
                                        <AvatarImage
                                          src={student.avatarUrl}
                                          alt={student.name}
                                          data-ai-hint="student person"
                                        />
                                        <AvatarFallback>
                                          {student.name.charAt(0)}
                                        </AvatarFallback>
                                      </Avatar>
                                      <span className="font-medium">
                                        {student.name}
                                      </span>
                                    </div>
                                  </TableCell>
                                  <TableCell>{student.email}</TableCell>
                                  <TableCell>{student.phone}</TableCell>
                                  <TableCell className="text-right">
                                     <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() =>
                                        handleEditStudent(
                                          student,
                                          batch.id
                                        )
                                      }
                                    >
                                      <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() =>
                                        handleDeleteStudent(
                                          batch.id,
                                          student.id
                                        )
                                      }
                                    >
                                      <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                  </TableCell>
                                </TableRow>
                              ))
                            ) : (
                              <TableRow>
                                <TableCell
                                  colSpan={5}
                                  className="h-24 text-center"
                                >
                                  No students in this batch yet.
                                </TableCell>
                              </TableRow>
                            )}
                          </TableBody>
                        </Table>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <div className="text-center text-muted-foreground py-12">
                <p>No batches found.</p>
                <p className="text-sm">
                  Get started by adding a new batch.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

       {/* Edit Student Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Student</DialogTitle>
          </DialogHeader>
          {editingStudent && (
             <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Photo</Label>
                    <div className="col-span-3 flex items-center gap-4">
                        <Avatar className="h-16 w-16">
                            <AvatarImage src={editingStudent.avatarUrl} alt={editingStudent.name} />
                            <AvatarFallback>{editingStudent.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <Input 
                            id="editStudentPhoto"
                            type="file"
                            accept="image/*"
                            ref={editFileInputRef}
                            onChange={(e) => handleImageChange(e, (url) => setEditingStudent({...editingStudent, avatarUrl: url}))}
                            className="col-span-3"
                        />
                    </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="editStudentId" className="text-right">
                    Student ID
                    </Label>
                    <Input
                    id="editStudentId"
                    value={editingStudent.id}
                    className="col-span-3"
                    disabled
                    />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="editStudentName" className="text-right">
                    Student Name
                    </Label>
                    <Input
                    id="editStudentName"
                    value={editingStudent.name}
                    onChange={(e) => setEditingStudent({...editingStudent, name: e.target.value})}
                    className="col-span-3"
                    />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="editStudentEmail" className="text-right">
                    Email
                    </Label>
                    <Input
                    id="editStudentEmail"
                    value={editingStudent.email}
                    onChange={(e) => setEditingStudent({...editingStudent, email: e.target.value})}
                    className="col-span-3"
                    type="email"
                    />
                </div>
                 <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="editStudentPhone" className="text-right">
                    Phone
                    </Label>
                    <Input
                    id="editStudentPhone"
                    value={editingStudent.phone}
                    onChange={(e) => setEditingStudent({...editingStudent, phone: e.target.value})}
                    className="col-span-3"
                    type="tel"
                    />
                </div>
            </div>
          )}
          <DialogFooter>
            <DialogClose asChild>
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
            </DialogClose>
            <Button onClick={handleUpdateStudent} className="button-interactive">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
       {/* Edit Batch Dialog */}
        <Dialog open={isEditBatchDialogOpen} onOpenChange={setIsEditBatchDialogOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Batch Name</DialogTitle>
                </DialogHeader>
                {editingBatch && (
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="editBatchName" className="text-right">
                                Name
                            </Label>
                            <Input
                                id="editBatchName"
                                value={editingBatch.name}
                                onChange={(e) => setEditingBatch({ ...editingBatch, name: e.target.value })}
                                className="col-span-3"
                            />
                        </div>
                    </div>
                )}
                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsEditBatchDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleUpdateBatch} className="button-interactive">Save Changes</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

        {/* Delete Batch Confirmation Dialog */}
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the
                        <span className="font-semibold"> {deletingBatch?.name} </span>
                         batch and all its students.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteBatch}>Continue</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    </>
  );
}
