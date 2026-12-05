/// <reference types="cypress" />
// @ts-check
import { Imposter, Mountebank, type Stub } from '@anev/ts-mountebank'
import request from 'superagent'

class MountebankWrapper {
  mountebank: Mountebank
  managementUrl: string
  port: number

  constructor(port: number, managementUrl: string) {
    this.port = port
    this.managementUrl = managementUrl
    this.mountebank = new Mountebank().withURL(managementUrl)
  }

  public get serviceUrl(): string {
    return `http://localhost:${this.port}`
  }
  private async tryDeleteImposter(): Promise<void> {
    try {
      // just try to delete in case an imposter is there
      await this.mountebank.deleteImposter(this.port)
    } catch {
      // swallow; just attempt a best-effort cleanup
    }
  }

  public async createImposter(): Promise<void> {
    await this.tryDeleteImposter()
    const imposter = new Imposter().withPort(this.port).withRecordRequests(true)
    const response = await request
      .post(`${this.managementUrl}/imposters`)
      .send(JSON.stringify(imposter))

    if (response.statusCode !== 201)
      throw new Error(
        `Problem creating imposter: ${JSON.stringify(response?.error)}`
      )
  }

  deleteStub(stubId: number) {
    return request.delete(
      `${this.managementUrl}/imposters/${this.port}/stubs/${stubId}`
    )
  }

  public async addStubsToImposter(stubs: Stub[]): Promise<void> {
    const response = await request
      .put(`${this.managementUrl}/imposters/${this.port}/stubs`)
      .send(JSON.stringify({ stubs }))

    if (response.statusCode !== 200)
      throw new Error(
        `Problem adding stubs to imposter: ${JSON.stringify(response?.error)}`
      )
  }
}

export default MountebankWrapper
