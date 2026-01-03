import React from 'react';
import { Routes, Route } from 'react-router-dom';
import TeacherDashboard from '../components/Teacher/TeacherDashboard';
import UploadMaterial from '../components/Teacher/UploadMaterial';
import StudyMaterials from '../components/Teacher/StudyMaterials';

const TeacherRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<TeacherDashboard />} />
      <Route path="/upload-material" element={<UploadMaterial />} />
      <Route path="/materials" element={<StudyMaterials />} />
      {/* Add more teacher routes as needed */}
    </Routes>
  );
};

export default TeacherRoutes;
