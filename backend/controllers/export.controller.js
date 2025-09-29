import User from '../models/user.model.js';
import Job from '../models/job.model.js';
import Application from '../models/application.model.js';
import ExcelJS from 'exceljs';

export const exportData = async (req, res) => {
  try {
    const { type, format = 'excel' } = req.query;
    
    if (!type) {
      return res.status(400).json({
        success: false,
        message: 'Export type is required'
      });
    }

    let data;
    let filename;
    let headers = [];

    switch (type) {
      case 'users':
        data = await User.find().select('-password').lean();
        filename = 'users';
        headers = [
          'Name', 'Email', 'Phone', 'Role', 'Status', 
          'Is Verified', 'Is Premium', 'Created At'
        ];
        break;

      case 'jobs':
        data = await Job.find()
          .populate('companyId', 'companyName email')
          .lean();
        filename = 'jobs';
        headers = [
          'Title', 'Company', 'Company Email', 'Location', 'Job Type', 'Work Mode',
          'Experience Level', 'Salary Range', 'Status', 'Approved', 'Created At'
        ];
        break;

      case 'companies':
        // Companies are employer users in your system
        data = await User.find({ role: 'employer' }).select('-password').lean();
        filename = 'companies';
        headers = [
          'Company Name', 'Email', 'Phone', 'Industry', 'Size', 'Website', 
          'Description', 'Tags', 'Status', 'Created At'
        ];
        break;

      case 'applications':
        data = await Application.find()
          .populate('jobId', 'title')
          .populate('applicantId', 'name email')
          .populate('companyId', 'companyName')
          .lean();
        filename = 'applications';
        headers = [
          'Job Title', 'Applicant Name', 'Applicant Email', 
          'Company', 'Status', 'Applied At'
        ];
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid export type'
        });
    }

    if (format === 'excel') {
      return exportToExcel(res, data, headers, filename, type);
    } else if (format === 'csv') {
      return exportToCSV(res, data, headers, filename, type);
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid format. Use "excel" or "csv"'
      });
    }

  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({
      success: false,
      message: 'Error exporting data'
    });
  }
};

const exportToExcel = async (res, data, headers, filename, type) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(filename);

  // Add headers
  worksheet.addRow(headers);

  // Style headers
  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE6E6FA' }
  };
  headerRow.border = {
    bottom: { style: 'thin' }
  };

  // Add data rows
  data.forEach(item => {
    const row = mapDataToRow(item, type);
    worksheet.addRow(row);
  });

  // Auto-fit columns
  worksheet.columns.forEach(column => {
    let maxLength = 0;
    column.eachCell({ includeEmpty: true }, cell => {
      const columnLength = cell.value ? cell.value.toString().length : 10;
      if (columnLength > maxLength) {
        maxLength = columnLength;
      }
    });
    column.width = Math.min(Math.max(maxLength + 2, 10), 50);
  });

  // Set response headers
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename=${filename}_${Date.now()}.xlsx`);

  // Write to response
  await workbook.xlsx.write(res);
  res.end();
};

const exportToCSV = (res, data, headers, filename, type) => {
  let csvContent = headers.join(',') + '\n';

  data.forEach(item => {
    const row = mapDataToRow(item, type);
    const escapedRow = row.map(field => 
      `"${String(field || '').replace(/"/g, '""')}"`
    );
    csvContent += escapedRow.join(',') + '\n';
  });

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=${filename}_${Date.now()}.csv`);
  res.send(csvContent);
};

const mapDataToRow = (item, type) => {
  switch (type) {
    case 'users':
      return [
        item.name || '',
        item.email || '',
        item.phone || '',
        item.role || '',
        item.status || '',
        item.isVerified ? 'Yes' : 'No',
        item.isPremium ? 'Yes' : 'No',
        new Date(item.createdAt).toLocaleDateString()
      ];

    case 'jobs':
      return [
        item.title || '',
        item.companyId?.companyName || 'N/A',
        item.companyId?.email || 'N/A',
        item.location || '',
        item.jobType || '',
        item.workMode || '',
        item.experienceLevel || '',
        item.salaryRange || '',
        item.status || '',
        item.approved ? 'Yes' : 'No',
        new Date(item.createdAt).toLocaleDateString()
      ];

    case 'companies':
      // For companies, we're using employer users
      return [
        item.companyName || item.name || '',
        item.email || '',
        item.phone || '',
        item.industry || '',
        item.size || '',
        item.website || '',
        (item.description || '').substring(0, 100) + (item.description && item.description.length > 100 ? '...' : ''),
        item.tags?.join(', ') || '',
        item.status || '',
        new Date(item.createdAt).toLocaleDateString()
      ];

    case 'applications':
      return [
        item.jobId?.title || 'N/A',
        item.applicantId?.name || 'N/A',
        item.applicantId?.email || 'N/A',
        item.companyId?.companyName || 'N/A',
        item.status || '',
        new Date(item.appliedAt).toLocaleDateString()
      ];

    default:
      return [];
  }
};