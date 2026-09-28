'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Project } from '@/types';
import { useApp } from '@/context/AppContext';

export default function ProjectsPage() {
  const { refreshKey } = useApp();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  useEffect(() => {
    fetch('/api/projects')
      .then(res => res.json())
      .then(json => {
        if (json.success) setProjects(json.data);
      })
      .finally(() => setLoading(false));
  }, [refreshKey]);

  const getStageDisplay = (stage: string) => {
    switch (stage) {
      case 'INTAKE_REQUEST': return 'Request Submitted';
      case 'CONCEPT_SANCTION': return 'Department Review';
      case 'TECHNICAL_SURVEY': return 'Technical Assessment';
      case 'APPROVALS_DEPENDENCIES': return 'Required Clearances';
      case 'PROCUREMENT_TENDER':
      case 'PROCUREMENT_TENDERING': return 'Tendering';
      case 'EXECUTION_CONSTRUCTION':
      case 'BUILD_INSTALL': return 'Construction';
      case 'SURVEILLANCE_INSPECTION': return 'Inspection';
      case 'OPERATIONAL_MAINTENANCE':
      case 'OPERATE': return 'Operational';
      default: return stage.replace(/_/g, ' ');
    }
  };

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.ownerDepartmentName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCategory === 'ALL' || p.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="max-w-[1440px] mx-auto py-8 px-6 lg:px-10 space-y-8">
      {/* Header */}
      <div className="space-y-1">
        <div className="text-xs text-[#5E6B7A]">
          <Link href="/" className="hover:underline">Home</Link> &middot; <span>Projects</span>
        </div>
        <h1 className="text-3xl font-bold text-[#102A43]">
          Infrastructure Projects
        </h1>
        <p className="text-base text-[#5E6B7A]">
          Current capital infrastructure projects, active progress stages, and responsible departments.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-lg border border-[#D8DEE6] flex flex-col sm:flex-row gap-3 items-center justify-between shadow-xs">
        <div className="w-full sm:w-80">
          <input
            type="text"
            placeholder="Search by project name, code or department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 bg-[#F5F7FA] border border-[#D8DEE6] rounded text-sm focus:bg-white focus:outline-none focus:border-[#17365D]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto text-xs">
          <span className="font-semibold text-[#5E6B7A] shrink-0">Category:</span>
          {['ALL', 'TRANSPORT', 'UTILITY', 'ENERGY', 'SOCIAL'].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded font-semibold transition-colors shrink-0 ${
                selectedCategory === cat
                  ? 'bg-[#17365D] text-white'
                  : 'bg-[#F5F7FA] text-[#182230] hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Projects List */}
      {loading ? (
        <div className="py-12 text-center text-[#5E6B7A]">Loading infrastructure projects...</div>
      ) : filteredProjects.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-[#D8DEE6]">
          <p className="text-base font-semibold text-[#182230]">No projects match the selected filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="bg-white rounded-lg border border-[#D8DEE6] p-6 space-y-4 hover:border-[#17365D] transition-colors shadow-xs"
            >
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#17365D] bg-[#17365D]/10 px-2 py-0.5 rounded">
                      {project.code}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-[#5E6B7A] font-semibold">
                      {project.category}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-[#2E7D32]/10 text-[#2E7D32] font-semibold">
                      {project.status === 'ACTIVE' ? 'In Progress' : project.status}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-[#102A43]">
                    <Link href={`/projects/${project.id}`} className="hover:text-[#17365D] hover:underline">
                      {project.name}
                    </Link>
                  </h2>

                  <p className="text-sm text-[#5E6B7A] leading-relaxed max-w-4xl">
                    {project.description}
                  </p>

                  <div className="pt-2 flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-[#5E6B7A]">
                    <div>Department: <strong className="text-[#182230]">{project.ownerDepartmentName}</strong></div>
                    <div>Corridor: <strong className="text-[#182230]">{project.location?.corridor || 'State Corridor'}</strong></div>
                    <div>Project Manager: <strong className="text-[#182230]">{project.projectManager}</strong></div>
                  </div>
                </div>

                <div className="lg:text-right shrink-0 flex flex-col justify-between items-start lg:items-end gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 border-[#D8DEE6]">
                  <div>
                    <div className="text-xs text-[#5E6B7A]">Sanctioned Cost</div>
                    <div className="text-lg font-bold font-mono text-[#102A43]">
                      ₹ {(project.estimatedBudgetInr / 10000000).toFixed(2)} Cr
                    </div>
                  </div>

                  <Link
                    href={`/projects/${project.id}`}
                    className="px-4 py-2 rounded bg-[#17365D] text-white hover:bg-[#102A43] font-semibold text-xs transition-colors"
                  >
                    View Project Progress &rarr;
                  </Link>
                </div>
              </div>

              {/* Progress Summary */}
              <div className="pt-3 border-t border-[#D8DEE6] flex items-center justify-between text-xs text-[#5E6B7A]">
                <div>
                  Current Step: <strong className="text-[#17365D] font-bold">{getStageDisplay(project.lifecycleStage)}</strong>
                </div>
                <div>
                  Target Date: <strong className="text-[#182230]">{project.targetCompletionDate}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
