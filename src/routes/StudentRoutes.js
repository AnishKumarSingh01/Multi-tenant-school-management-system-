import React from "react";
import { Routes, Route } from "react-router-dom";
import StudentDashboard from "../components/Student/StudentDashboard";
import ViewMaterials from "../components/Student/ViewMaterials";
import ViewExams from "../components/Student/ViewExams";
import ViewFees from "../components/Student/ViewFees";
import ViewSubjects from "../components/Student/ViewSubjects";

const StudentRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<StudentDashboard />} />
      <Route path="/materials" element={<ViewMaterials />} />
      <Route path="/exams" element={<ViewExams />} />
      <Route path="/fees" element={<ViewFees />} />
      <Route path="/subjects" element={<ViewSubjects />} />
    </Routes>
  );
};

export default StudentRoutes;
