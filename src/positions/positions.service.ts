import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service'; // adjust path as needed

@Injectable()
export class PositionsService {
  constructor(private readonly db: DatabaseService) {}

  async createPosition(positionCode: string, positionName: string, userId: number) {
    const query = `
      INSERT INTO positions (position_code, position_name, id)
      VALUES (?, ?, ?)
    `;
    await this.db.getPool().query(query, [positionCode, positionName, userId]);
    return { message: 'Position created successfully' };
  }

  async getAllPositions() {
    const [rows] = await this.db.getPool().query('SELECT * FROM positions');
    return rows as any;
  }

  async getPositionById(positionId: number) {
    const [rows] = await this.db.getPool().query('SELECT * FROM positions WHERE position_id = ?', [positionId]);
    return (rows as any)[0];
  }

  async updatePosition(positionId: number, positionCode: string, positionName: string) {
    const query = `
      UPDATE positions
      SET position_code = ?, position_name = ?, updated_at = CURRENT_TIMESTAMP
      WHERE position_id = ?
    `;
    await this.db.getPool().query(query, [positionCode, positionName, positionId]);
    return { message: 'Position updated successfully' };
  }

  async deletePosition(positionId: number) {
    await this.db.getPool().query('DELETE FROM positions WHERE position_id = ?', [positionId]);
    return { message: 'Position deleted successfully' };
  }
}
