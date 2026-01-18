import { Injectable } from '@nestjs/common'
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib'

@Injectable()
export class PdfService {
  async generatePdfFromCsv(csvData: string): Promise<Uint8Array> {
    // Split the CSV data into rows and columns
    const rows = csvData.split('\n').map(row => row.split(','))

    // Create a new PDF document
    const pdfDoc = await PDFDocument.create()

    // Set up the PDF content
    //const content = pdfDoc.getPages()[0];

    // Set the font and text size
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica)

    // Add a new page to the PDF
    const page = pdfDoc.addPage([600, 400])
    const { width, height } = page.getSize()

    // Set up the PDF content
    page.drawText('Textify Report', {
      x: 50,
      y: height - 50,
      size: 18,
      font: helveticaFont,
      color: rgb(0, 0, 0),
    })

    // Set table properties
    const table = {
      x: 50,
      y: height - 100,
      cellMargin: 10,
      fontSize: 12,
      font: helveticaFont,
      rowHeight: 20,
      tableWidth: 500,
      tableMargin: 10, // Adjust the margin
      textColor: rgb(0, 0, 0), // Custom text color
      backgroundColor: rgb(1, 1, 1), // Custom background color
      borderColor: rgb(0, 0, 0), // Custom border color
    }

    const drawTable = tableData => {
      const cellPadding = -10
      const headerBackgroundColor = rgb(0.996078431372549, 0.9372549019607843, 0.8666666666666667) // Custom background color for headers

      const drawRow = (rowData, y, isHeaderRow = false) => {
        const cellWidth = table.tableWidth / rowData.length
        rowData.forEach((cell, i) => {
          // Calculate the horizontal centering position
          const centerX = table.x + i * cellWidth + table.cellMargin

          // Calculate the vertical centering position with padding
          const textHeight = table.font.sizeAtHeight(table.fontSize) // Use 0 for baseline
          const centerY = y - table.rowHeight / 2 + textHeight / 2 - cellPadding // Adjusted for padding
          // Set background color for headers row
          const cellBackgroundColor = isHeaderRow
            ? headerBackgroundColor
            : table.backgroundColor

          // Draw cell outlines (borders)
          page.drawRectangle({
            x: table.x + i * cellWidth,
            y,
            width: cellWidth,
            height: table.rowHeight,
            borderWidth: 1,
            borderColor: table.borderColor, // Custom border color
            color: cellBackgroundColor,
          })

          page.drawText(cell, {
            x: centerX,
            y: centerY,
            size: table.fontSize,
            font: table.font,
            color: table.textColor,
          })
        })
      }

      let y = table.y
      tableData.forEach((rowData, index) => {
        const isHeaderRow = index === 0 // Check if it's the first row (headers row)
        drawRow(rowData, y, isHeaderRow)
        y -= table.rowHeight
      })

      //   // Draw table outlines (borders)
      //   page.drawRectangle({
      //     x: table.x - table.tableMargin, // Adjust the left margin
      //     y: table.y - table.tableMargin, // Adjust the top margin
      //     width: table.tableWidth + 2 * table.tableMargin, // Adjust the total width including margins
      //     height: table.rowHeight * tableData.length + 2 * table.tableMargin, // Adjust the total height including margins
      //     borderWidth: 1,
      //     borderColor: table.borderColor, // Custom border color
      //   })
    }

    // Create a table with CSV data
    const csvTable = [...rows]

    drawTable(csvTable)

    // Serialize the PDF to bytes
    const pdfBytes = await pdfDoc.save()

    return pdfBytes
  }
}
