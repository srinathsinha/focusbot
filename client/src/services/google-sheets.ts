// Google Sheets API service
export class GoogleSheetsService {
  private apiKey: string;
  private spreadsheetId: string;

  constructor() {
    this.apiKey = process.env.GOOGLE_SHEETS_API_KEY || '';
    this.spreadsheetId = process.env.GOOGLE_SHEETS_ID || '';
  }

  private async makeRequest(range: string, method: 'GET' | 'POST' = 'GET', values?: any[][]): Promise<any> {
    const baseUrl = `https://sheets.googleapis.com/v4/spreadsheets/${this.spreadsheetId}`;
    
    let url = `${baseUrl}/values/${range}`;
    const options: RequestInit = {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
    };

    if (method === 'POST' && values) {
      url += ':append?valueInputOption=RAW';
      options.method = 'POST';
      options.body = JSON.stringify({
        values
      });
    }

    const response = await fetch(url, options);
    
    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Google Sheets API error: ${error}`);
    }

    return response.json();
  }

  async saveTask(task: {
    date: string;
    text: string;
    status: string;
    timeCompleted?: string;
    priority: number;
    source: string;
  }): Promise<void> {
    try {
      const values = [[
        task.date,
        task.text,
        task.status,
        task.timeCompleted || '',
        task.priority.toString(),
        task.source
      ]];

      await this.makeRequest('Tasks!A:F', 'POST', values);
    } catch (error) {
      console.error('Error saving task to Google Sheets:', error);
      throw error;
    }
  }

  async saveNote(note: {
    timestamp: string;
    text: string;
  }): Promise<void> {
    try {
      const values = [[
        note.timestamp,
        note.text
      ]];

      await this.makeRequest('Notes!A:B', 'POST', values);
    } catch (error) {
      console.error('Error saving note to Google Sheets:', error);
      throw error;
    }
  }

  async saveJournalEntry(entry: {
    date: string;
    mood?: number;
    topOfMind?: string;
    newTasks?: string;
    taskReorder?: string;
    freeformNotes?: string;
  }): Promise<void> {
    try {
      const values = [[
        entry.date,
        entry.mood?.toString() || '',
        entry.topOfMind || '',
        entry.newTasks || '',
        entry.taskReorder || '',
        entry.freeformNotes || ''
      ]];

      await this.makeRequest('Journal!A:F', 'POST', values);
    } catch (error) {
      console.error('Error saving journal entry to Google Sheets:', error);
      throw error;
    }
  }

  async getTasks(): Promise<any[]> {
    try {
      const response = await this.makeRequest('Tasks!A:F');
      return response.values || [];
    } catch (error) {
      console.error('Error fetching tasks from Google Sheets:', error);
      throw error;
    }
  }

  async getNotes(): Promise<any[]> {
    try {
      const response = await this.makeRequest('Notes!A:B');
      return response.values || [];
    } catch (error) {
      console.error('Error fetching notes from Google Sheets:', error);
      throw error;
    }
  }

  async getJournalEntries(): Promise<any[]> {
    try {
      const response = await this.makeRequest('Journal!A:F');
      return response.values || [];
    } catch (error) {
      console.error('Error fetching journal entries from Google Sheets:', error);
      throw error;
    }
  }
}

export const googleSheetsService = new GoogleSheetsService();
