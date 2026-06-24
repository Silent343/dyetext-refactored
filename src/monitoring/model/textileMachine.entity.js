/**
 * @class TextileMachine
 * @description Domain entity representing a textile machine
 */
export class TextileMachine {
  constructor(data = {}) {
    this.id                   = data.id || '';
    // Support both camelCase (API) and snake_case (json-server)
    this.machineInformationId = data.machine_information_id || data.machineInformationId || '';
    this.name                 = data.name || '';
    this.assetType            = data.asset_type || data.assetType || '';
    this.status               = data.status || '';
    // serialNumber is mapped from number_machine in json-server
    this.serialNumber         = data.number_machine || data.serialNumber || data.numberMachine || '';
    this.numberMachine        = this.serialNumber;
    this.floor                = data.floor || '';
    this.zone                 = data.zone || '';
    this.dateInstallation     = data.date_installation || data.dateInstallation || '';
  }
}
