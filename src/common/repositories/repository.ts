import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import {
  DeepPartial,
  FindOptionsWhere,
  FindOneOptions,
  FindManyOptions,
  SelectQueryBuilder,
  Repository,
} from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { QueryDeepPartialEntity } from "typeorm/query-builder/QueryPartialEntity";

export class BaseEntity {
  id?: unknown;
  deletedAt?: Date | null;
  isDeleted?: boolean;
}

@Injectable()
export abstract class BaseRepository<T extends BaseEntity> {
  constructor(
    @InjectRepository(BaseEntity)
    private readonly baseRepository: Repository<T>
  ) {}

  /* eslint-disable  @typescript-eslint/no-explicit-any */
  async findAll(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Promise<T[]> {
    const { page = 1, limit = 10, ...filter } = params;
    const options: FindManyOptions<T> = {
      where: filter as FindOptionsWhere<T>,
      skip: (page - 1) * limit,
      take: limit,
    };

    try {
      return await this.baseRepository.find(options);
    } catch (error) {
      throw new InternalServerErrorException(
        `Error fetching records: ${error.message}`
      );
    }
  }

  async findOneById(id: string): Promise<T> {
    const entity = await this.baseRepository.findOne({
      where: { id } as FindOptionsWhere<T>,
    } as FindOneOptions<T>);

    if (!entity) throw new NotFoundException(`Entity with ID ${id} not found`);

    return entity;
  }

  async findOneByFilter(filter: Partial<T>): Promise<T | undefined> {
    try {
      return await this.baseRepository.findOne({
        where: filter as FindOptionsWhere<T>,
      } as FindOneOptions<T>);
    } catch (error) {
      throw new InternalServerErrorException(
        `Error fetching record by filter: ${error.message}`
      );
    }
  }

  async count(filter: Partial<T>): Promise<number> {
    try {
      return await this.baseRepository.count({
        where: filter as FindOptionsWhere<T>,
      });
    } catch (error) {
      throw new InternalServerErrorException(
        `Error counting records: ${error.message}`
      );
    }
  }

  async create(entity: DeepPartial<T>): Promise<T> {
    const newEntity = this.baseRepository.create(entity);
    try {
      return await this.baseRepository.save(newEntity);
    } catch (error) {
      throw new InternalServerErrorException(
        `Error creating entity: ${error.message}`
      );
    }
  }

  async update(
    id: string,
    params: QueryDeepPartialEntity<T>
  ): Promise<boolean> {
    try {
      const updateResult = await this.baseRepository.update(id, params);
      return updateResult.affected > 0;
    } catch (error) {
      throw new InternalServerErrorException(
        `Error updating entity with ID ${id}: ${error.message}`
      );
    }
  }
  async softDelete(id: string): Promise<boolean> {
    try {
      const entity = await this.baseRepository.findOne({
        where: { id } as FindOptionsWhere<T>,
      } as FindOneOptions<T>);
      if (!entity)
        throw new InternalServerErrorException(
          `Entity with ID ${id} not found`
        );
      entity.deletedAt = new Date();
      await this.baseRepository.save(entity);

      return true;
    } catch (error) {
      throw new InternalServerErrorException(
        `Error soft deleting entity with ID ${id}: ${error.message}`
      );
    }
  }

  async hardDelete(id: number): Promise<boolean> {
    try {
      const result = await this.baseRepository.delete(id);

      return result.affected > 0;
    } catch (error) {
      throw new InternalServerErrorException(
        `Error hard deleting entity with ID ${id}: ${error.message}`
      );
    }
  }

  async executeQuery<R>(
    queryBuilderFn: (qb: SelectQueryBuilder<T>) => SelectQueryBuilder<T>
  ): Promise<R[]> {
    const qb = this.baseRepository.createQueryBuilder();
    queryBuilderFn(qb);

    try {
      return (await qb.getRawMany()) as R[];
    } catch (error) {
      throw new InternalServerErrorException(
        `Error executing raw query: ${error.message}`
      );
    }
  }
}
