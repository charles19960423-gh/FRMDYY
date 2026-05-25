const ExcelJS = require('exceljs');
const path = require('path');

async function checkExcel() {
  const filePath = path.join('/Users/jxcm/Documents/枫榕bar/98-枫榕仓库管理系统/03-数据/20260519配件.xlsx');
  
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  
  const worksheet = workbook.getWorksheet(1);
  if (!worksheet) {
    console.log('Excel文件中没有工作表');
    return;
  }
  
  console.log('=== Excel文件结构分析 ===\n');
  
  // 获取表头
  console.log('表头行（第1行）：');
  const headerRow = worksheet.getRow(1);
  const headers = [];
  headerRow.eachCell((cell, colNumber) => {
    const value = cell?.value;
    headers.push({ col: colNumber, value: value ? String(value) : '' });
    console.log(`  列${colNumber}: ${value || '(空)'}`);
  });
  
  console.log('\n数据预览（前5行）：');
  let rowCount = 0;
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber > 1 && rowCount < 5) {
      console.log(`\n  第${rowNumber}行：`);
      row.eachCell((cell, colNumber) => {
        const value = cell?.value;
        const valueStr = value ? (typeof value === 'object' && value.toISOString ? value.toISOString().split('T')[0] : String(value)) : '';
        console.log(`    列${colNumber}: ${valueStr || '(空)'}`);
      });
      rowCount++;
    }
  });
  
  console.log(`\n=== 数据统计 ===`);
  console.log(`总行数（含表头）: ${worksheet.rowCount}`);
  console.log(`有效数据行数: ${worksheet.rowCount - 1}`);
}

checkExcel().catch(err => {
  console.error('读取Excel失败:', err);
  process.exit(1);
});
