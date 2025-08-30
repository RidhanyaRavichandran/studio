"use client";

import { useState } from "react";
import { PlusCircle, Trash2, UserPlus } from "lucide-react";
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

export default function RosterManagement() {
  const [batches, setBatches] = useState<Batch[]>(STUDENTS_DATA);
  const [newBatchName, setNewBatchName] = useState("");
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentId, setNewStudentId] = useState("");
  const [selectedBatch, setSelectedBatch] = useState<string>(
    STUDENTS_DATA[0]?.id || ""
  );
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

  const handleAddStudent = () => {
    if (!newStudentName.trim() || !newStudentId.trim() || !selectedBatch) {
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
      avatarUrl: `https://picsum.photos/seed/${newStudentId}/100/100`,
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
    toast({
      title: "Student Added",
      description: `Successfully added ${newStudentName} to the selected batch.`,
    });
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
    <div className="grid grid-cols-1 gap-6">
      <Card>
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
                <Button>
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
                    <Button onClick={handleAddBatch}>Add Batch</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" disabled={batches.length === 0}>
                  <UserPlus /> Add Student
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Student</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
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
                    <Button onClick={handleAddStudent}>Add Student</Button>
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
                  <AccordionTrigger className="text-lg font-medium">
                    {batch.name} ({batch.students.length} students)
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="rounded-lg border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-[100px]">ID</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead className="text-right">
                              Actions
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {batch.students.length > 0 ? (
                            batch.students.map((student) => (
                              <TableRow key={student.id}>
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
                                <TableCell className="text-right">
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
                                colSpan={3}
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
  );
}
